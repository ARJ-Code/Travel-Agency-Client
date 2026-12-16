import { Navigate, Route, Routes } from "react-router";
import UsersApp from "../pages/app/users/UsersApp";
import PlaceApp from "../pages/app/place/PlaceApp";
import ActivityApp from "../pages/app/activity/ActivityApp";
import FlightApp from "../pages/app/flight/FlightApp";
import ExcursionApp from "../pages/app/excursion/ExcursionApp";
import HotelApp from "../pages/app/hotel/HotelApp";
import PrivateRoutes from "./PrivateRoutes";
import { Roles } from "../types/auth";
import FacilityApp from "../pages/app/facility/FacilityApp";
import CityApp from "../pages/app/city/CityApp";
import AccountsApp from "../pages/app/accounts/AccountsApp";
import AgenciesApp from "../pages/app/agencies/AgenciesApp";
import AuditLog from "../pages/audit/AuditLog";
import SettingsApp from "../pages/app/settings/SettingsApp";
import SettlementsApp from "../pages/app/settlements/SettlementsApp";

const AppRoute = () => (
  <Routes>
    <Route
      path="/users"
      element={
        <PrivateRoutes component={UsersApp} requiredRoles={[Roles.AdminApp]} />
      }
    ></Route>
    <Route path="/accounts" element={<AccountsApp />}></Route>
    <Route path="/agencies" element={<AgenciesApp />}></Route>
    <Route path="/audit" element={<AuditLog />}></Route>
    {/* both users of the app read it; only its admin changes the fee */}
    <Route path="/settings" element={<SettingsApp />}></Route>
    {/* both users of the app record the transfers of the payouts */}
    <Route path="/settlements" element={<SettlementsApp />}></Route>
    <Route path="/city" element={<CityApp />}></Route>
    <Route path="/facility" element={<FacilityApp />}></Route>
    <Route path="/hotel" element={<HotelApp />}></Route>
    <Route path="/excursion" element={<ExcursionApp />}></Route>
    <Route path="/flight" element={<FlightApp />}></Route>
    <Route path="/activity" element={<ActivityApp />}></Route>
    <Route path="/place" element={<PlaceApp />}></Route>
    <Route path="*" element={<Navigate to="/" />}></Route>
  </Routes>
);

export default AppRoute;
