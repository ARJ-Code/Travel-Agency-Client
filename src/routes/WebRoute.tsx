import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import HomeView from "../pages/HomeView";
import PrivateRoutes from "./PrivateRoutes";
import { Roles } from "../types/auth";
import PageLoading from "../layout/PageLoading";

// every area is loaded when it is first visited; the landing comes with the app
const SearchResults = lazy(() => import("../pages/search/SearchResults"));
const OfferRoute = lazy(() => import("./OfferRoute"));
const ServiceRoute = lazy(() => import("./ServiceRoute"));
const Packages = lazy(() => import("../pages/home/packages/Packages"));
const AppRoute = lazy(() => import("./AppRouter"));
const AgencyRoute = lazy(() => import("./AgencyRouter"));
const ReservesTourist = lazy(() => import("../pages/reserve/ReserveTourist"));
const ProfileRoute = lazy(() => import("./ProfileRoute"));
const CartPage = lazy(() => import("../pages/cart/CartPage"));
const CheckoutPage = lazy(() => import("../pages/cart/CheckoutPage"));
const AgencyPage = lazy(() => import("../pages/home/agency/AgencyPage"));

export const WebRouter = () => {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/search" element={<SearchResults />} />
        <Route path="/offer/*" element={<OfferRoute />}></Route>
        <Route path="/service/*" element={<ServiceRoute />}></Route>
        <Route path="/package" element={<Packages />}></Route>
        {/* the public page of an agency (not under /agency, the panel) */}
        <Route path="/agencies/:id" element={<AgencyPage />}></Route>
        <Route
          path="/reserve"
          element={
            <PrivateRoutes
              requiredRoles={[Roles.Tourist]}
              component={ReservesTourist}
            />
          }
        ></Route>

        {/* the cart of the tourist and its payment */}
        <Route
          path="/cart"
          element={<PrivateRoutes requiredRoles={[Roles.Tourist]} component={CartPage} />}
        ></Route>
        <Route
          path="/checkout"
          element={<PrivateRoutes requiredRoles={[Roles.Tourist]} component={CheckoutPage} />}
        ></Route>

        <Route
          path="/profile/*"
          element={
            <PrivateRoutes
              requiredRoles={[Roles.Tourist]}
              component={ProfileRoute}
            />
          }
        ></Route>

        <Route
          path="/app/*"
          element={
            <PrivateRoutes
              requiredRoles={[Roles.AdminApp, Roles.EmployeeApp]}
              component={AppRoute}
            />
          }
        ></Route>
        <Route
          path="/agency/*"
          element={
            <PrivateRoutes
              requiredRoles={[
                Roles.AdminAgency,
                Roles.ManagerAgency,
                Roles.EmployeeAgency,
              ]}
              component={AgencyRoute}
            />
          }
        ></Route>
        <Route path="/" element={<HomeView />}></Route>
        <Route path="*" element={<Navigate to="/" />}></Route>
      </Routes>
    </Suspense>
  );
};
