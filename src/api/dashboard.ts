import {
  ActivityPoint,
  AgencyRanking,
  AgencySummary,
  AppSummary,
  CatalogUsageSummary,
  DashboardQuery,
  EmployeeSales,
  FeesSummary,
  PendingWork,
  Ranking,
  SalesPoint,
  Series,
  TopOffer,
  TopPackage,
} from "../types/dashboard";
import { apiDownload, apiWithToken, ExportFormat } from "./fetch";

// ?from=...&to=...&interval=... without the empty values
export const dashboardParams = (query: Partial<DashboardQuery>) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query))
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  return params.toString();
};

const read = <T,>(endpoint: string) => (query: Partial<DashboardQuery>) =>
  apiWithToken<unknown, T>(`${endpoint}?${dashboardParams(query)}`, {});

// GET <endpoint>/export with the query of the dashboard and the format
export const exportDashboard = (
  endpoint: string,
  query: Partial<DashboardQuery>,
  format: ExportFormat
) => {
  const params = dashboardParams(query);
  return apiDownload(
    `${endpoint}/export?${params ? `${params}&` : ""}format=${format}`,
    `${endpoint.split("/").pop()}.${format}`
  );
};

// the dashboard of the agency of the user (its admin and managers)
export const agencyDashboard = () => ({
  summary: read<AgencySummary>("dashboard/agency/summary"),
  salesOverTime: read<Series<SalesPoint>>("dashboard/agency/sales-over-time"),
  topPackages: read<Ranking<TopPackage>>("dashboard/agency/top-packages"),
  topOffers: read<Ranking<TopOffer>>("dashboard/agency/top-offers"),
  employees: read<Ranking<EmployeeSales>>("dashboard/agency/employees"),
});

// the overview of the platform for the users of the app
export const appDashboard = () => ({
  summary: read<AppSummary>("dashboard/app/summary"),
  fees: read<FeesSummary>("dashboard/app/fees"),
  agencies: read<Ranking<AgencyRanking>>("dashboard/app/agencies"),
  activity: read<Series<ActivityPoint>>("dashboard/app/activity"),
  pending: read<PendingWork>("dashboard/app/pending"),
  catalog: read<CatalogUsageSummary>("dashboard/app/catalog"),
});
