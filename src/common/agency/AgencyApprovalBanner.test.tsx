import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ReactNode, useState } from "react";
import AgencyApprovalBanner from "./AgencyApprovalBanner";
import { fakeApi } from "../../test/api";
import { UserContext } from "../../context/UserContext";
import { Roles, User, UserAgencyContext } from "../../types/auth";
import { AgencyStatus } from "../../types/agency";

const agencyUser = (
  role: Roles,
  agencyStatus: AgencyStatus,
  rejectionReason: string | null = null
): UserAgencyContext => ({
  id: "u1",
  name: "Ana",
  token: "jwt",
  role,
  agencyId: "a1",
  agencyName: "Sol Travel",
  faxNumber: null,
  agencyStatus,
  rejectionReason,
});

// the session of the user, which the banner updates as login does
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
    <MemoryRouter initialEntries={["/agency/catalog/hotels"]}>
      <Session initial={user}>
        <AgencyApprovalBanner />
      </Session>
    </MemoryRouter>
  );

const me = (status: AgencyStatus, rejectionReason: string | null = null) => ({
  "Agency/me": { body: { id: "a1", name: "Sol Travel", status, rejectionReason } },
});

describe("the banner of an agency not approved yet", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("explains that a pending agency only completes its profile and documents", async () => {
    vi.stubGlobal("fetch", fakeApi(me("Pending")));
    renderBanner(agencyUser(Roles.AdminAgency, "Pending"));

    expect(screen.getByText("Sol Travel is pending approval")).toBeInTheDocument();
    expect(screen.getByText(/cannot create offers, packages, reserves or users/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to the profile" })).toHaveAttribute(
      "href",
      "/agency/settings/profile"
    );
    expect(screen.queryByRole("button", { name: "Send to review again" })).not.toBeInTheDocument();
  });

  it("shows why the agency was rejected and lets its admin send it to review again", async () => {
    const api = fakeApi({
      ...me("Rejected", "The license expired"),
      "Agency/me/resubmit": {
        body: {
          agencyId: "a1",
          name: "Sol Travel",
          status: "Pending",
          registrationFee: 150,
          currency: "USD",
        },
      },
    });
    vi.stubGlobal("fetch", api);
    renderBanner(agencyUser(Roles.AdminAgency, "Rejected", "The license expired"));

    expect(screen.getByText("Sol Travel was rejected")).toBeInTheDocument();
    expect(screen.getByText("Reason: The license expired")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send to review again" }));

    expect(await screen.findByText("Sol Travel is pending approval")).toBeInTheDocument();
    expect(api).toHaveBeenCalledWith(
      expect.stringMatching(/\/Agency\/me\/resubmit$/),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("leaves the resubmission to the admin of the agency", () => {
    vi.stubGlobal("fetch", fakeApi(me("Rejected", "The license expired")));
    renderBanner(agencyUser(Roles.ManagerAgency, "Rejected", "The license expired"));

    expect(screen.getByText("Reason: The license expired")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send to review again" })).not.toBeInTheDocument();
  });

  it("goes away when the platform approves the agency, without a new login", async () => {
    vi.stubGlobal("fetch", fakeApi(me("Approved")));
    renderBanner(agencyUser(Roles.AdminAgency, "Pending"));

    expect(screen.getByText("Sol Travel is pending approval")).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(screen.queryByText("Sol Travel is pending approval")).not.toBeInTheDocument()
    );
  });

  it("is not shown for an approved agency", () => {
    vi.stubGlobal("fetch", fakeApi({}));
    const { container } = renderBanner(agencyUser(Roles.AdminAgency, "Approved"));

    expect(container).toBeEmptyDOMElement();
  });
});
