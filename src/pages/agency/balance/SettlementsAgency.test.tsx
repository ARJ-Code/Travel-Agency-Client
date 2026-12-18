import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ReactNode } from "react";
import SettlementsAgency from "./SettlementsAgency";
import { fakeApi } from "../../../test/api";
import { resetStripe, stripeMock } from "../../../test/stripe";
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

describe("the settlements of an agency", () => {
  beforeEach(resetStripe);
  afterEach(() => vi.unstubAllGlobals());

  it("lists the settlements, and only the admin pays", async () => {
    vi.stubGlobal("fetch", routes());
    render(session(Roles.ManagerAgency, <SettlementsAgency />));

    expect(await screen.findByText("To be paid by the agency")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pay $40.00" })).not.toBeInTheDocument();
  });

  it("lets the admin pay a settlement the agency owes with a saved method", async () => {
    const api = routes({
      "payments/config": { body: { publishableKey: "pk_test_1" } },
      "Agency/me/payment-methods": {
        body: [{ id: "m1", type: "card", label: "Visa ···· 4242", isDefault: true, createdAt: "2026-01-01" }],
      },
      // 3D Secure asked for
      "POST Agency/me/settlements/s1/payment": {
        body: { clientSecret: "pi_settlement", amount: 40, currency: "USD", paid: false },
      },
      "POST Agency/me/settlements/s1/confirm": { body: { ...charge, status: "Paid" } },
    });
    vi.stubGlobal("fetch", api);
    render(session(Roles.AdminAgency, <SettlementsAgency />));

    fireEvent.click(await screen.findByRole("button", { name: "Pay $40.00" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Pay the settlement")).toBeInTheDocument();
    expect(await within(dialog).findByRole("radio", { name: /Visa ···· 4242/ })).toBeChecked();
    fireEvent.click(await within(dialog).findByRole("button", { name: /Pay \$40\.00/ }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Agency\/me\/settlements\/s1\/confirm$/),
        expect.objectContaining({ method: "POST" })
      )
    );
    const [, init] = api.mock.calls.find(([u]) => /settlements\/s1\/payment$/.test(u.toString()))!;
    expect(JSON.parse(init!.body as string)).toEqual({ paymentMethodId: "m1", savePaymentMethod: false });
    expect(stripeMock.handleNextAction).toHaveBeenCalledWith({ clientSecret: "pi_settlement" });
    expect(stripeMock.confirmPayment).not.toHaveBeenCalled();
  });
});
