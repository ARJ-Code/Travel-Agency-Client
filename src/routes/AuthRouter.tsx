import { Route, Routes, Navigate } from "react-router";
import TouristRegister from "../pages/auth/TouristRegister";
import AgencyRegister from "../pages/auth/AgencyRegister";
import Login from "../pages/auth/Login";
import logo from "../assets/logo.jpg";

export const AuthRouter = () => {
  return (
    <div className="auth-main">
      <aside className="auth-visual">
        <img className="auth-visual-logo" src={logo} alt="" />
        <p className="auth-visual-title">Your next trip starts here</p>
        <p className="auth-visual-text">
          Book hotels, excursions and flights from travel agencies, or publish
          your own offers.
        </p>
      </aside>
      <div className="auth-panel">
        <Routes>
          <Route path="/register/tourist" element={<TouristRegister />}></Route>
          <Route path="/register/agency" element={<AgencyRegister />}></Route>
          <Route path="/login" element={<Login />}></Route>
          <Route
            path="*"
            element={<Navigate to="/auth/login" replace></Navigate>}
          ></Route>
        </Routes>
      </div>
    </div>
  );
};
