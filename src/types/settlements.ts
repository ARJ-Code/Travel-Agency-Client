// The money between the platform and the agencies: every online sale owes the
// agency its price minus the online commission, every counter sale owes the
// platform the counter commission, and settlements close those movements.

// GET and PUT /Settings/commission-rates (percent): the counter one lower
export interface CommissionRates {
  online: number;
  counter: number;
}

// PUT /Agency/me/payout-account: the password of the admin confirms it
export interface PayoutAccountForm {
  holder: string;
  bank: string;
  accountNumber: string;
  currency: string;
  password: string;
}

// where the platform pays the agency; verified when the holder is the legal
// name of the agency or the admin of the app accepts it
export interface PayoutAccount {
  holder: string;
  bank: string;
  accountNumber: string;
  currency: string;
  verified: boolean;
  updatedAt: string;
}

// the balance in one currency: what is not settled yet (+ the platform owes
// the agency) and the settlements not paid yet
export interface CurrencyBalance {
  currency: string;
  unsettled: number;
  payoutPending: number;
  chargePending: number;
}

// GET /Agency/me/balance
export interface Balance {
  balances: CurrencyBalance[];
  settlementRequestedAt: string | null;
  // a charge not paid in time: the agency only reads until it pays it
  overdue: boolean;
  payoutAccount: PayoutAccount | null;
  rates: CommissionRates;
}

export type LedgerType = "OnlineSale" | "CounterSale" | "Refund";

export const ledgerTypes: LedgerType[] = ["OnlineSale", "CounterSale", "Refund"];

// /Ledger (OData)
export interface LedgerEntry {
  id: string;
  type: LedgerType;
  reserveId: string | null;
  amount: number;
  commissionRate: number;
  commission: number;
  net: number;
  currency: string;
  createdAt: string;
  settlementId: string | null;
}

export type SettlementStatus = "PayoutPending" | "ChargePending" | "Paid" | "Closed";

export const settlementStatuses: SettlementStatus[] = [
  "PayoutPending",
  "ChargePending",
  "Paid",
  "Closed",
];

// /Settlement (OData): amount > 0 the platform pays the agency, < 0 the
// agency pays the platform
export interface Settlement {
  id: string;
  agencyId: string;
  amount: number;
  currency: string;
  status: SettlementStatus;
  until: string;
  dueAt: string | null;
  paidAt: string | null;
  transferReference: string | null;
  payoutAccountNumber: string | null;
  createdAt: string;
}
