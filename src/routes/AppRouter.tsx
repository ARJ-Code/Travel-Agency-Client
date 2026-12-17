import { useContext } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useTranslation } from "react-i18next";
import PlaceApp from "../pages/app/place/PlaceApp";
import ActivityApp from "../pages/app/activity/ActivityApp";
import FlightApp from "../pages/app/flight/FlightApp";
import ExcursionApp from "../pages/app/excursion/ExcursionApp";
import HotelApp from "../pages/app/hotel/HotelApp";
import PrivateRoutes from "./PrivateRoutes";
import { Roles } from "../types/auth";
import { UserContext } from "../context/UserContext";
import FacilityApp from "../pages/app/facility/FacilityApp";
import CityApp from "../pages/app/city/CityApp";
import AccountsApp from "../pages/app/accounts/AccountsApp";
import AgenciesApp from "../pages/app/agencies/AgenciesApp";
import AuditLog from "../pages/audit/AuditLog";
import AgencyFeeApp from "../pages/app/settings/AgencyFeeApp";
import CommissionsApp from "../pages/app/settings/CommissionsApp";
import SettlementsApp from "../pages/app/settlements/SettlementsApp";
import SettlementRequests from "../pages/app/settlements/SettlementRequests";
import DashboardApp from "../pages/app/dashboard/DashboardApp";
import SectionLayout from "../common/SectionLayout";
import { appSections, AppSectionKey } from "../common/appSections";

// the routes before the sections, kept for saved links
const moved: [string, string][] = [
  ["hotel", "services/hotels"],
  ["excursion", "services/excursions"],
  ["flight", "services/flights"],
  ["place", "catalog/places"],
  ["city", "catalog/cities"],
  ["activity", "catalog/activities"],
  ["facility", "catalog/facilities"],
  ["accounts", "accounts/users"],
  ["agencies", "accounts/agencies"],
  ["users", "accounts/employees"],
  ["audit", "accounts/audit"],
  ["settlements", "finance/settlements"],
  ["settings", "finance/fee"],
];

// /app/*: the admin panel of the platform in sections (appSections), each one
// a submenu of the sider and a nav over its pages, one table per page at most
const AppRoute = () => {
  const { t } = useTranslation();
  const { user } = useContext(UserContext);
  const sections = appSections(t, user?.role);

  const layout = (key: AppSectionKey) => {
    const section = sections.find((x) => x.key === key)!;
    return <SectionLayout title={section.title} links={section.links} />;
  };

  return (
    <Routes>
      <Route path="overview" element={layout("overview")}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardApp />} />
      </Route>

      <Route path="services" element={layout("services")}>
        <Route index element={<Navigate to="hotels" replace />} />
        <Route path="hotels" element={<HotelApp />} />
        <Route path="excursions" element={<ExcursionApp />} />
        <Route path="flights" element={<FlightApp />} />
      </Route>

      <Route path="catalog" element={layout("catalog")}>
        <Route index element={<Navigate to="places" replace />} />
        <Route path="places" element={<PlaceApp />} />
        <Route path="cities" element={<CityApp />} />
        <Route path="activities" element={<ActivityApp />} />
        <Route path="facilities" element={<FacilityApp />} />
      </Route>

      <Route path="accounts" element={layout("accounts")}>
        <Route index element={<Navigate to="users" replace />} />
        <Route path="users" element={<AccountsApp key="users" />} />
        <Route path="agencies" element={<AgenciesApp />} />
        <Route
          path="employees"
          element={
            <PrivateRoutes requiredRoles={[Roles.AdminApp]}>
              <AccountsApp key="employees" employees />
            </PrivateRoutes>
          }
        />
        <Route path="audit" element={<AuditLog />} />
      </Route>

      <Route path="finance" element={layout("finance")}>
        <Route index element={<Navigate to="settlements" replace />} />
        {/* both users of the app record the transfers of the payouts */}
        <Route path="settlements" element={<SettlementsApp />} />
        <Route path="requests" element={<SettlementRequests />} />
        {/* both users of the app read them; only its admin changes them */}
        <Route path="fee" element={<AgencyFeeApp />} />
        <Route path="commissions" element={<CommissionsApp />} />
      </Route>

      {moved.map(([from, to]) => (
        <Route key={from} path={from} element={<Navigate to={`/app/${to}`} replace />} />
      ))}
      <Route path="*" element={<Navigate to="/app/overview/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoute;
