import { useContext } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useTranslation } from "react-i18next";
import PackagesAgency from "../pages/agency/packages/PackagesAgency";
import TicketAgency from "../pages/agency/TicketAgency";
import UsersAgency from "../pages/agency/users/UsersAgency";
import PrivateRoutes from "./PrivateRoutes";
import { Roles } from "../types/auth";
import { UserContext } from "../context/UserContext";
import FlightOfferAgency from "../pages/agency/offers/flight/FlightOfferAgency";
import ExcursionOffer from "../pages/agency/offers/excursion/ExcursionOffer";
import HotelOfferAgency from "../pages/agency/offers/hotel/HotelOffer";
import ReservesAgency from "../pages/agency/reserves/ReservesAgency";
import AuditLog from "../pages/audit/AuditLog";
import ProfileAgency from "../pages/agency/profile/ProfileAgency";
import CancellationAgency from "../pages/agency/profile/CancellationAgency";
import DocumentsAgency from "../pages/agency/profile/DocumentsAgency";
import BalanceAgency from "../pages/agency/balance/BalanceAgency";
import SettlementsAgency from "../pages/agency/balance/SettlementsAgency";
import LedgerAgency from "../pages/agency/balance/LedgerAgency";
import PaymentMethodsAgency from "../pages/agency/balance/PaymentMethodsAgency";
import DashboardAgency from "../pages/agency/dashboard/DashboardAgency";
import CheckTicket from "../pages/agency/tickets/CheckTicket";
import SectionLayout from "../common/SectionLayout";
import { agencySections, AgencySectionKey } from "../common/agencySections";
import { useAgencyApproval } from "../common/agency/approval";

const managers = [Roles.AdminAgency, Roles.ManagerAgency];

// the routes before the sections, kept for saved links
const moved: [string, string][] = [
  ["ticket", "sales/tickets"],
  ["check-ticket", "sales/check"],
  ["reserve", "reserves/counter"],
  ["offer/hotel", "catalog/hotels"],
  ["offer/excursion", "catalog/excursions"],
  ["offer/flight", "catalog/flights"],
  ["package", "catalog/packages"],
  ["balance", "finance/balance"],
  ["profile", "settings/profile"],
  ["users", "settings/users"],
  ["audit", "settings/audit"],
];

// /agency/*: the panel of the agency in sections (agencySections), each one a
// group of the sider and a nav over its pages, one table per page at most
const AgencyRoute = () => {
  const { t } = useTranslation();
  const { user } = useContext(UserContext);
  const { approved } = useAgencyApproval();
  const sections = agencySections(t, user?.role, approved);

  // the nav of a section; the section of another role has none (its guard
  // sends the user away)
  const layout = (key: AgencySectionKey) => {
    const section = sections.find((x) => x.key === key);
    return <SectionLayout title={section?.title ?? ""} links={section?.links ?? []} />;
  };

  return (
    <Routes>
      <Route
        path="overview"
        element={<PrivateRoutes requiredRoles={managers}>{layout("overview")}</PrivateRoutes>}
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardAgency />} />
      </Route>

      <Route path="sales" element={layout("sales")}>
        <Route index element={<Navigate to="tickets" replace />} />
        <Route path="tickets" element={<TicketAgency />} />
        {/* every agency role checks the tickets of its reserves */}
        <Route path="check" element={<CheckTicket />} />
      </Route>

      <Route path="reserves" element={layout("reserves")}>
        <Route index element={<Navigate to="counter" replace />} />
        <Route path="counter" element={<ReservesAgency key="counter" kind="counter" />} />
        <Route path="online" element={<ReservesAgency key="online" kind="online" />} />
      </Route>

      <Route
        path="catalog"
        element={<PrivateRoutes requiredRoles={managers}>{layout("catalog")}</PrivateRoutes>}
      >
        <Route index element={<Navigate to="hotels" replace />} />
        <Route path="hotels" element={<HotelOfferAgency />} />
        <Route path="excursions" element={<ExcursionOffer />} />
        <Route path="flights" element={<FlightOfferAgency />} />
        <Route path="packages" element={<PackagesAgency />} />
      </Route>

      <Route
        path="finance"
        element={<PrivateRoutes requiredRoles={managers}>{layout("finance")}</PrivateRoutes>}
      >
        <Route index element={<Navigate to="balance" replace />} />
        <Route path="balance" element={<BalanceAgency />} />
        <Route path="settlements" element={<SettlementsAgency />} />
        <Route path="ledger" element={<LedgerAgency />} />
        <Route
          path="payment-methods"
          element={
            <PrivateRoutes component={PaymentMethodsAgency} requiredRoles={[Roles.AdminAgency]} />
          }
        />
      </Route>

      <Route path="settings" element={layout("settings")}>
        <Route index element={<Navigate to="profile" replace />} />
        {/* every agency role reads them; its admin and managers edit them */}
        <Route path="profile" element={<ProfileAgency />} />
        <Route path="cancellation" element={<CancellationAgency />} />
        <Route path="documents" element={<DocumentsAgency />} />
        <Route
          path="users"
          element={<PrivateRoutes component={UsersAgency} requiredRoles={[Roles.AdminAgency]} />}
        />
        <Route
          path="audit"
          element={<PrivateRoutes component={AuditLog} requiredRoles={managers} />}
        />
      </Route>

      {moved.map(([from, to]) => (
        <Route key={from} path={from} element={<Navigate to={`/agency/${to}`} replace />} />
      ))}
      <Route path="*" element={<Navigate to="/agency/sales/tickets" replace />} />
    </Routes>
  );
};

export default AgencyRoute;
