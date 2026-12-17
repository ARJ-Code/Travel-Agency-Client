// The dashboards of the agencies and of the app (GET /dashboard/agency/*,
// /dashboard/app/*): aggregations of the API for a period

export type DashboardInterval = "day" | "week" | "month";
export type DashboardOrder = "revenue" | "reserves";

// the query of every endpoint: from (inclusive) and to (exclusive) in ISO, the
// periods of the series, the size and order of the rankings
export interface DashboardQuery {
  from: string;
  to: string;
  interval?: DashboardInterval;
  top?: number;
  orderBy?: DashboardOrder;
  agencyId?: string;
}

// reserves: the confirmed ones created in the period; money: sales minus
// refunds by channel, and the commission of the platform
export interface SalesSummary {
  reserves: number;
  counterReserves: number;
  onlineReserves: number;
  people: number;
  sales: number;
  refunds: number;
  revenue: number;
  counterRevenue: number;
  onlineRevenue: number;
  commission: number;
  netRevenue: number;
  averageTicket: number;
}

export interface AgencySummary {
  from: string;
  to: string;
  currency: string;
  current: SalesSummary;
  previous: SalesSummary;
}

export interface SalesPoint {
  period: string;
  reserves: number;
  counterReserves: number;
  onlineReserves: number;
  people: number;
  revenue: number;
  counterRevenue: number;
  onlineRevenue: number;
  commission: number;
}

export interface ActivityPoint {
  period: string;
  newAgencies: number;
  newTourists: number;
  reserves: number;
  people: number;
  revenue: number;
  counterRevenue: number;
  onlineRevenue: number;
  commission: number;
}

export interface Series<T> {
  from: string;
  to: string;
  interval: DashboardInterval;
  timeZone: string;
  currency: string;
  points: T[];
}

export interface Ranking<T> {
  from: string;
  to: string;
  currency: string;
  items: T[];
}

export interface TopPackage {
  id: string;
  name: string;
  isSingleOffer: boolean;
  isActive: boolean;
  reserves: number;
  people: number;
  revenue: number;
  availablePlaces: number | null;
}

export interface TopOffer {
  id: string;
  name: string;
  type: "hotel" | "excursion" | "flight";
  isActive: boolean;
  startDate: string | null;
  reserves: number;
  people: number;
  revenue: number;
  availablePlaces: number;
}

export interface EmployeeSales {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  tickets: number;
  people: number;
  revenue: number;
}

export type AgencyState = "Pending" | "FeePending" | "Active" | "Inactive" | "Rejected";

export interface AgencyRanking {
  id: string;
  name: string;
  state: AgencyState;
  reserves: number;
  people: number;
  revenue: number;
  commission: number;
}

export interface AppSummary {
  from: string;
  to: string;
  currency: string;
  agencies: { state: AgencyState; count: number }[];
  users: { role: string; active: number; inactive: number }[];
  newAgencies: number;
  newTourists: number;
  activeOffers: number;
  activePackages: number;
  sales: SalesSummary;
  previousSales: SalesSummary;
  platformRevenue: { commission: number; fees: number; total: number };
}

export interface FeesSummary {
  from: string;
  to: string;
  collected: number;
  collectedAmount: number;
  pending: number;
  pendingAmount: number;
  currentFee: number | null;
  currency: string;
}

export interface PendingAgency {
  id: string;
  name: string;
  legalName: string;
  createdAt: string;
  documentCount: number;
}

export interface PendingWork {
  approvals: number;
  oldestApprovals: PendingAgency[];
  feePending: number;
  payoutAccountsToVerify: number;
  settlementRequests: number;
  payoutsPending: number;
  chargesOverdue: number;
}

export interface CatalogUsage {
  id: string;
  name: string;
  activeOffers: number;
}

export interface CatalogUsageSummary {
  hotels: CatalogUsage[];
  excursions: CatalogUsage[];
  flights: CatalogUsage[];
}
