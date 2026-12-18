import { Navigate, Route, Routes } from "react-router";
import AccountLayout from "../pages/profile/AccountLayout";
import ProfileTourist from "../pages/profile/ProfileTourist";
import TravelersTourist from "../pages/profile/TravelersTourist";
import PaymentMethodsTourist from "../pages/profile/PaymentMethodsTourist";

// /profile/*: the account of the tourist, one page per section
const ProfileRoute = () => (
  <Routes>
    <Route element={<AccountLayout />}>
      <Route index element={<ProfileTourist />}></Route>
      <Route path="travelers" element={<TravelersTourist />}></Route>
      <Route path="payment-methods" element={<PaymentMethodsTourist />}></Route>
    </Route>
    <Route path="*" element={<Navigate to="/profile" replace />}></Route>
  </Routes>
);

export default ProfileRoute;
