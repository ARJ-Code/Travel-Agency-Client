import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import AgenciesApp from "./AgenciesApp";
import { fakeApi } from "../../../test/api";
import { UserContext } from "../../../context/UserContext";
import { Roles, User } from "../../../types/auth";
import { AdminAgency } from "../../../types/admin";

const agency = (fields: Partial<AdminAgency>): AdminAgency => ({
  id: "a1",
  name: "Sol Travel",
  legalName: "Sol Travel S.A.",
  taxId: "TX-123",
  countryCode: "CU",
  address: "23 and L, Havana",
  phone: "+53 7 832 7000",
  contactEmail: "info@sol.com",
  website: "https://sol.com",
  description: "Trips around the island",
  faxNumber: null,
  logoId: null,
  logoUrl: null,
  status: "Pending",
  reviewedById: null,
  reviewedAt: null,
  rejectionReason: null,
  registrationFee: 150,
  currency: "USD",
  documentCount: 1,
  isActive: true,
  createdAt: "2026-12-01T10:00:00Z",
  userCount: 1,
  offerCount: 0,
  payoutAccount: "None",
  settlementRequestedAt: null,
  ...fields,
});

const renderAs = (role: Roles) => {
  const user: User = { id: "u", name: "Eva", token: "jwt", role };
  return render(
    <MemoryRouter>
      <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
        <AgenciesApp />
      </UserContext.Provider>
    </MemoryRouter>
  );
};

// a form modal, by its title
const modal = async (title: string) =>
  (await screen.findByText(title)).closest(".ant-modal") as HTMLElement;

const urls = (api: ReturnType<typeof fakeApi>) =>
  api.mock.calls.map(([input]) => decodeURIComponent(input.toString()));

describe("the agencies in the admin panel", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({
      AdminAgency: { body: [agency({})], total: 1 },
      AgencyDocument: {
        body: [
          {
            id: "d1",
            agencyId: "a1",
            type: "License",
            name: "license.pdf",
            url: "https://files/license.pdf",
            createdAt: "2026-12-01T10:00:00Z",
          },
        ],
      },
      "AdminAgency/a1/approve": { status: 204 },
      "AdminAgency/a1/reject": { status: 204 },
      "AdminAgency/a1": { body: agency({ name: "Sol Travel Group" }) },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lists the pending agencies first, with their status", async () => {
    renderAs(Roles.EmployeeApp);

    expect(await screen.findByText("Sol Travel")).toBeInTheDocument();
    expect(screen.getAllByText("Pending").length).toBeGreaterThan(0);
    expect(urls(api)[0]).toMatch(/\$filter=.*status eq 'Pending'/);
  });

  it("lists every agency on the All tab", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByText("All"));

    await vi.waitFor(() => expect(urls(api).filter((u) => /\/AdminAgency\?/i.test(u))).toHaveLength(2));
    expect(urls(api).at(-1)).not.toMatch(/status eq/);
  });

  it("reviews an agency with its documents and approves it", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByRole("button", { name: "Review Sol Travel" }));

    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText("TX-123")).toBeInTheDocument();
    const link = await within(sheet).findByRole("link", { name: "license.pdf" });
    expect(link).toHaveAttribute("href", "https://files/license.pdf");
    expect(urls(api).find((u) => /AgencyDocument\?/i.test(u))).toMatch(/agencyId eq a1/);

    fireEvent.click(within(sheet).getByRole("button", { name: /Approve/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Approve" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminAgency\/a1\/approve$/i),
        expect.objectContaining({ method: "POST" })
      )
    );
  });

  it("rejects an agency with a reason", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByRole("button", { name: "Review Sol Travel" }));
    const sheet = await screen.findByRole("dialog");
    fireEvent.click(within(sheet).getByRole("button", { name: /Reject/ }));

    const form = await modal("Reject Sol Travel");
    fireEvent.change(within(form).getByLabelText("Reason"), {
      target: { value: "The license expired" },
    });
    fireEvent.click(within(form).getByRole("button", { name: "Reject" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminAgency\/a1\/reject$/i),
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ reason: "The license expired" }),
        })
      )
    );
  });

  it("does not reject without a reason", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByRole("button", { name: "Review Sol Travel" }));
    const sheet = await screen.findByRole("dialog");
    fireEvent.click(within(sheet).getByRole("button", { name: /Reject/ }));
    const form = await modal("Reject Sol Travel");
    fireEvent.click(within(form).getByRole("button", { name: "Reject" }));

    expect(await within(form).findByText("Introduce the reason")).toBeInTheDocument();
    expect(urls(api).some((u) => /reject$/i.test(u))).toBe(false);
  });

  it("approves a pending agency from its row", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByRole("button", { name: "Approve Sol Travel" }));
    fireEvent.click(await screen.findByRole("button", { name: "Approve" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminAgency\/a1\/approve$/i),
        expect.objectContaining({ method: "POST" })
      )
    );
  });

  it("rejects a pending agency from its row", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByRole("button", { name: "Reject Sol Travel" }));
    const form = await modal("Reject Sol Travel");
    fireEvent.change(within(form).getByLabelText("Reason"), {
      target: { value: "The license expired" },
    });
    fireEvent.click(within(form).getByRole("button", { name: "Reject" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminAgency\/a1\/reject$/i),
        expect.objectContaining({ body: JSON.stringify({ reason: "The license expired" }) })
      )
    );
  });

  it("does not offer approving an agency that is not pending", async () => {
    api = fakeApi({
      AdminAgency: {
        body: [agency({ status: "Rejected", rejectionReason: "The license expired" })],
        total: 1,
      },
    });
    vi.stubGlobal("fetch", api);
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByRole("button", { name: "Review Sol Travel" }));
    const sheet = await screen.findByRole("dialog");

    expect(within(sheet).getByText("Rejected: The license expired")).toBeInTheDocument();
    expect(within(sheet).queryByRole("button", { name: /Approve/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve Sol Travel" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reject Sol Travel" })).not.toBeInTheDocument();
  });

  it("lets only the admin of the app edit an agency", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("Sol Travel");

    expect(screen.queryByRole("button", { name: "Edit Sol Travel" })).not.toBeInTheDocument();
  });

  it("edits the whole profile of an agency as the admin of the app", async () => {
    renderAs(Roles.AdminApp);
    await screen.findByText("Sol Travel");

    fireEvent.click(screen.getByRole("button", { name: "Edit Sol Travel" }));
    const form = await modal("Edit Sol Travel");
    fireEvent.change(within(form).getByLabelText("Name of the agency"), {
      target: { value: "Sol Travel Group" },
    });
    fireEvent.change(within(form).getByLabelText("Tax id"), { target: { value: "TX-999" } });
    fireEvent.click(within(form).getByRole("button", { name: "Save" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminAgency\/a1$/i),
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({
            name: "Sol Travel Group",
            legalName: "Sol Travel S.A.",
            taxId: "TX-999",
            countryCode: "CU",
            address: "23 and L, Havana",
            phone: "+53 7 832 7000",
            contactEmail: "info@sol.com",
            website: "https://sol.com",
            description: "Trips around the island",
          }),
        })
      )
    );
  });

  it("shows the payout account and the settlement request, and verifies only an unverified account", async () => {
    api = fakeApi({
      AdminAgency: {
        body: [
          agency({ id: "a1", status: "Approved", payoutAccount: "Unverified", settlementRequestedAt: "2026-12-10T10:00:00Z" }),
          agency({ id: "a2", name: "Mar Tours", status: "Approved", payoutAccount: "Verified" }),
        ],
        total: 2,
      },
      "AdminAgency/a1/payout-account/verify": { body: { verified: true } },
    });
    vi.stubGlobal("fetch", api);
    renderAs(Roles.AdminApp);

    expect(await screen.findByText("Not verified")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByText("2026-12-10")).toBeInTheDocument();
    expect(screen.getByLabelText(/Verify.*Sol Travel/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Verify.*Mar Tours/i)).not.toBeInTheDocument();
  });
});
