import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ReactNode, useState } from "react";
import AgencyPaymentsBanner from "./AgencyPaymentsBanner";
import { fakeApi } from "../../test/api";
import { stripeMock } from "../../test/stripe";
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
    <MemoryRouter initialEntries={["/agency/ticket"]}>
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

describe("the payments an agency owes the platform", () => {
  beforeEach(() => stripeMock.confirmPayment.mockReset().mockResolvedValue({}));
  afterEach(() => vi.unstubAllGlobals());

  it("lets the admin pay the registration fee and unlocks the panel at once", async () => {
    const api = fakeApi({
      ...balance(false),
      "payments/config": { body: { publishableKey: "pk_test_1" } },
      "POST Agency/me/fee/payment": { body: { clientSecret: "pi_fee", amount: 150, currency: "USD" } },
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
    fireEvent.click(await screen.findByRole("button", { name: /Pay \$150\.00/ }));

    expect(await screen.findByText("Unlocked")).toBeInTheDocument();
    expect(screen.queryByText("Sol Travel is approved: pay its registration fee")).not.toBeInTheDocument();
    expect(api).toHaveBeenCalledWith(
      expect.stringMatching(/\/Agency\/me\/fee\/confirm$/),
      expect.objectContaining({ method: "POST" })
    );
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
    expect(screen.getByRole("link", { name: "Go to the balance" })).toHaveAttribute(
      "href",
      "/agency/balance"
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
