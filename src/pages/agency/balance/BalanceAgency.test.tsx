import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReactNode } from "react";
import BalanceAgency from "./BalanceAgency";
import { fakeApi } from "../../../test/api";
import { resetStripe } from "../../../test/stripe";
import { UserContext } from "../../../context/UserContext";
import { Roles, UserAgencyContext } from "../../../types/auth";

vi.mock("@stripe/stripe-js", async () => (await import("../../../test/stripe")).stripeJs);
vi.mock("@stripe/react-stripe-js", async () => (await import("../../../test/stripe")).reactStripe);

const session = (role: Roles, children: ReactNode) => {
  const user: UserAgencyContext = {
    id: "u1",
    name: "Ana",
    token: "jwt",
    role,
    agencyId: "a1",
    agencyName: "Sol Travel",
    faxNumber: null,
    agencyStatus: "Approved",
    rejectionReason: null,
  };
  return (
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      {children}
    </UserContext.Provider>
  );
};

const balance = {
  balances: [{ currency: "USD", unsettled: 1250.5, payoutPending: 300, chargePending: 40 }],
  settlementRequestedAt: null,
  overdue: false,
  payoutAccount: {
    holder: "Sol Travel S.A.",
    bank: "Banco Metropolitano",
    accountNumber: "···· 6789",
    currency: "USD",
    verified: true,
    updatedAt: "2026-11-01T00:00:00Z",
  },
  rates: { online: 10, counter: 3 },
};

const charge = {
  id: "s1",
  agencyId: "a1",
  amount: -40,
  currency: "USD",
  status: "ChargePending",
  until: "2026-11-30T00:00:00Z",
  dueAt: "2026-12-15T00:00:00Z",
  paidAt: null,
  transferReference: null,
  payoutAccountNumber: null,
  createdAt: "2026-12-01T00:00:00Z",
};

const routes = (extra: Parameters<typeof fakeApi>[0] = {}) =>
  fakeApi({
    "Agency/me/balance": { body: balance },
    Settlement: { body: [charge], total: 1 },
    Ledger: {
      body: [
        {
          id: "l1",
          type: "OnlineSale",
          reserveId: "r1",
          amount: 500,
          commissionRate: 10,
          commission: 50,
          net: 450,
          currency: "USD",
          createdAt: "2026-12-02T10:00:00Z",
          settlementId: null,
        },
      ],
      total: 1,
    },
    ...extra,
  });

describe("the balance of an agency", () => {
  beforeEach(resetStripe);
  afterEach(() => vi.unstubAllGlobals());
  it("shows what is not settled, the commissions and the payout account", async () => {
    vi.stubGlobal("fetch", routes());
    render(session(Roles.ManagerAgency, <BalanceAgency />));

    expect(await screen.findByText("$1,250.50")).toBeInTheDocument();
    expect(screen.getByText("the platform owes the agency")).toBeInTheDocument();
    expect(screen.getByText("Commissions of the platform: 10% online, 3% at the counter")).toBeInTheDocument();
    expect(screen.getByText("Sol Travel S.A.")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
    // only the admin asks for a settlement; the tables are other pages
    expect(screen.queryByRole("button", { name: "Request settlement" })).not.toBeInTheDocument();
    expect(screen.queryByText("Online sale")).not.toBeInTheDocument();
    expect(screen.queryByText("Payment methods")).not.toBeInTheDocument();
  });

  it("lets the admin request a settlement", async () => {
    const api = routes({ "POST Agency/me/settlements/request": { status: 204 } });
    vi.stubGlobal("fetch", api);
    render(session(Roles.AdminAgency, <BalanceAgency />));

    fireEvent.click(await screen.findByRole("button", { name: "Request settlement" }));
    fireEvent.click(await screen.findByRole("button", { name: "OK" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Agency\/me\/settlements\/request$/),
        expect.objectContaining({ method: "POST" })
      )
    );
  });

  it("sets the payout account with the password of the admin", async () => {
    const api = routes({
      "PUT Agency/me/payout-account": {
        body: { ...balance.payoutAccount, holder: "Other Holder", verified: false },
      },
    });
    vi.stubGlobal("fetch", api);
    render(session(Roles.AdminAgency, <BalanceAgency />));

    fireEvent.click(await screen.findByRole("button", { name: "Change" }));
    fireEvent.change(await screen.findByLabelText("Holder"), { target: { value: "Other Holder" } });
    fireEvent.change(screen.getByLabelText("Account number"), { target: { value: "1234 5678" } });
    fireEvent.change(screen.getByLabelText("Your password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Agency\/me\/payout-account$/),
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({
            holder: "Other Holder",
            bank: "Banco Metropolitano",
            accountNumber: "12345678",
            currency: "USD",
            password: "secret",
          }),
        })
      )
    );
  });
});
