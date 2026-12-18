import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReactNode } from "react";
import LedgerAgency from "./LedgerAgency";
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

describe("the movements of an agency", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lists every movement with its commission", async () => {
    vi.stubGlobal("fetch", routes());
    render(session(Roles.ManagerAgency, <LedgerAgency />));

    expect(await screen.findByText("Online sale")).toBeInTheDocument();
    expect(screen.getByText("$50.00 (10%)")).toBeInTheDocument();
  });
});
