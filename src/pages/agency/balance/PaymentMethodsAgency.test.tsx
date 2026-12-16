import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReactNode } from "react";
import PaymentMethodsAgency from "./PaymentMethodsAgency";
import { fakeApi } from "../../../test/api";
import { UserContext } from "../../../context/UserContext";
import { Roles, UserAgencyContext } from "../../../types/auth";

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

describe("the payment methods of an agency", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lets the admin manage the saved payment methods of the agency", async () => {
    const api = routes({
      "Agency/me/payment-methods": {
        body: [
          { id: "m1", type: "card", label: "Visa ···· 4242", isDefault: true, createdAt: "2026-01-01T00:00:00Z" },
          { id: "m2", type: "card", label: "Mastercard ···· 4444", isDefault: false, createdAt: "2026-02-01T00:00:00Z" },
        ],
      },
      "POST Agency/me/payment-methods/m2/default": { status: 204 },
      "DELETE Agency/me/payment-methods/m1": { status: 204 },
    });
    vi.stubGlobal("fetch", api);
    render(session(Roles.AdminAgency, <PaymentMethodsAgency />));

    expect(await screen.findByRole("heading", { level: 1, name: "Payment methods" })).toBeInTheDocument();
    expect(await screen.findByText("Visa ···· 4242")).toBeInTheDocument();
    expect(screen.getByText("Default")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Make Mastercard ···· 4444 the default" }));
    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Agency\/me\/payment-methods\/m2\/default$/),
        expect.objectContaining({ method: "POST" })
      )
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete Visa ···· 4242" }));
    fireEvent.click(await screen.findByRole("button", { name: "OK" }));
    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Agency\/me\/payment-methods\/m1$/),
        expect.objectContaining({ method: "DELETE" })
      )
    );
  });
});
