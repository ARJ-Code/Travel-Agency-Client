import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ReactNode, useState } from "react";
import AgencyPaymentsBanner from "./AgencyPaymentsBanner";
import { fakeApi } from "../../test/api";
import { elementsMock, resetStripe, stripeMock } from "../../test/stripe";
import { UserContext } from "../../context/UserContext";
import { Roles, User, UserAgencyContext } from "../../types/auth";
import { useAgencyApproval } from "./approval";

vi.mock("@stripe/stripe-js", async () => (await import("../../test/stripe")).stripeJs);
vi.mock("@stripe/react-stripe-js", async () => (await import("../../test/stripe")).reactStripe);

const agencyUser = (role: Roles, fields: Partial<UserAgencyContext> = {}): UserAgencyContext => ({
  id: "u1",
  name: "Ana",
  token: "jwt",
  role,
  agencyId: "a1",
  agencyName: "Sol Travel",
  faxNumber: null,
  agencyStatus: "Approved",
  rejectionReason: null,
  ...fields,
});

// what the panel disables while the agency owes the platform
const Blocked = () => {
  const { blockedReason } = useAgencyApproval();
  return <span>{blockedReason ?? "Unlocked"}</span>;
};

const Session = ({ initial, children }: { initial: User; children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(initial);
  return (
    <UserContext.Provider value={{ user, login: setUser, logout: () => setUser(null) }}>
      {children}
    </UserContext.Provider>
  );
};

const renderBanner = (user: User) =>
  render(
    <MemoryRouter initialEntries={["/agency/sales/tickets"]}>
      <Session initial={user}>
        <AgencyPaymentsBanner />
        <Blocked />
      </Session>
    </MemoryRouter>
  );

const balance = (overdue: boolean) => ({
  "Agency/me/balance": {
    body: { balances: [], settlementRequestedAt: null, overdue, payoutAccount: null, rates: { online: 10, counter: 3 } },
  },
});

const bodyOf = (api: ReturnType<typeof fakeApi>, path: RegExp) =>
  JSON.parse(
    api.mock.calls.find(([u, init]) => path.test(u.toString()) && init?.method === "POST")![1]!
      .body as string
  );

describe("the payments an agency owes the platform", () => {
  beforeEach(resetStripe);
  afterEach(() => vi.unstubAllGlobals());

  it("lets the admin pay the registration fee with a new card and unlocks the panel at once", async () => {
    const api = fakeApi({
      ...balance(false),
      "payments/config": { body: { publishableKey: "pk_test_1" } },
      "POST Agency/me/fee/payment": {
        body: { clientSecret: "pi_fee", amount: 150, currency: "USD", paid: false },
      },
      "POST Agency/me/fee/confirm": { body: { id: "a1", status: "Approved", feePending: false } },
    });
    vi.stubGlobal("fetch", api);
    renderBanner(
      agencyUser(Roles.AdminAgency, { feePending: true, registrationFee: 150, currency: "USD" })
    );

    expect(screen.getByText("Sol Travel is approved: pay its registration fee")).toBeInTheDocument();
    expect(screen.getByText(/registration fee of \$150\.00/)).toBeInTheDocument();
    expect(screen.getByText("The registration fee of the agency is pending")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Pay registration fee/ }));
    // without saved methods, the new card at once; the payment is made on pay
    fireEvent.click(await screen.findByRole("checkbox", { name: "Save this card for future payments" }));
    expect(api.mock.calls.some(([u]) => /fee\/payment$/.test(u.toString()))).toBe(false);
    fireEvent.click(await screen.findByRole("button", { name: /Pay \$150\.00/ }));

    expect(await screen.findByText("Unlocked")).toBeInTheDocument();
    expect(elementsMock.submit).toHaveBeenCalled();
    expect(stripeMock.confirmPayment).toHaveBeenCalledWith(
      expect.objectContaining({ clientSecret: "pi_fee" })
    );
    expect(bodyOf(api, /\/Agency\/me\/fee\/payment$/)).toEqual({ savePaymentMethod: true });
    expect(screen.queryByText("Sol Travel is approved: pay its registration fee")).not.toBeInTheDocument();
    expect(api).toHaveBeenCalledWith(
      expect.stringMatching(/\/Agency\/me\/fee\/confirm$/),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("pays the fee with a saved method of the agency, charged at once", async () => {
    const api = fakeApi({
      ...balance(false),
      "payments/config": { body: { publishableKey: "pk_test_1" } },
      "Agency/me/payment-methods": {
        body: [{ id: "m1", type: "card", label: "Visa ···· 4242", isDefault: true, createdAt: "2026-01-01" }],
      },
      "POST Agency/me/fee/payment": {
        body: { clientSecret: null, amount: 150, currency: "USD", paid: true },
      },
    });
    vi.stubGlobal("fetch", api);
    renderBanner(
      agencyUser(Roles.AdminAgency, { feePending: true, registrationFee: 150, currency: "USD" })
    );

    fireEvent.click(screen.getByRole("button", { name: /Pay registration fee/ }));
    expect(await screen.findByRole("radio", { name: /Visa ···· 4242/ })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: /Pay \$150\.00/ }));

    expect(await screen.findByText("Unlocked")).toBeInTheDocument();
    expect(bodyOf(api, /\/Agency\/me\/fee\/payment$/)).toEqual({
      paymentMethodId: "m1",
      savePaymentMethod: false,
    });
    expect(stripeMock.confirmPayment).not.toHaveBeenCalled();
    expect(api.mock.calls.some(([u]) => /fee\/confirm$/.test(u.toString()))).toBe(false);
  });

  it("keeps the modal open with the reason of a failed payment", async () => {
    const api = fakeApi({
      ...balance(false),
      "payments/config": { body: { publishableKey: "pk_test_1" } },
      "POST Agency/me/fee/payment": { status: 400, body: { detail: "The payment failed: card declined" } },
    });
    vi.stubGlobal("fetch", api);
    renderBanner(
      agencyUser(Roles.AdminAgency, { feePending: true, registrationFee: 150, currency: "USD" })
    );

    fireEvent.click(screen.getByRole("button", { name: /Pay registration fee/ }));
    fireEvent.click(await screen.findByRole("button", { name: /Pay \$150\.00/ }));

    const dialog = screen.getByRole("dialog");
    expect(await within(dialog).findByText("The payment failed: card declined")).toBeInTheDocument();
    expect(screen.getByText("The registration fee of the agency is pending")).toBeInTheDocument();
    expect(stripeMock.confirmPayment).not.toHaveBeenCalled();
  });

  it("leaves the fee to the admin of the agency", () => {
    vi.stubGlobal("fetch", fakeApi({}));
    renderBanner(agencyUser(Roles.EmployeeAgency, { feePending: true }));

    expect(screen.getByText("The admin of the agency pays it.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Pay registration fee/ })).not.toBeInTheDocument();
  });

  it("warns about an overdue settlement and blocks the panel", async () => {
    vi.stubGlobal("fetch", fakeApi(balance(true)));
    renderBanner(agencyUser(Roles.ManagerAgency));

    expect(await screen.findByText("A settlement with the platform is overdue")).toBeInTheDocument();
    expect(screen.getByText("A settlement of the agency is overdue")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to the settlements" })).toHaveAttribute(
      "href",
      "/agency/finance/settlements"
    );
  });

  it("is not shown for an agency that owes nothing", async () => {
    const api = fakeApi(balance(false));
    vi.stubGlobal("fetch", api);
    renderBanner(agencyUser(Roles.AdminAgency));

    await vi.waitFor(() => expect(api).toHaveBeenCalled());
    expect(screen.getByText("Unlocked")).toBeInTheDocument();
    expect(screen.queryByText(/overdue|registration fee/)).not.toBeInTheDocument();
  });
});
