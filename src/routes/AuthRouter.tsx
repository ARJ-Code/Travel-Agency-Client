import { Route, Routes, Navigate } from "react-router";
import TouristRegister from "../pages/auth/TouristRegister";
import AgencyRegister from "../pages/auth/AgencyRegister";
import Login from "../pages/auth/Login";
import logo from "../assets/logo.jpg";
import { useTranslation } from "react-i18next";

export const AuthRouter = () => {
  const { t } = useTranslation();

  return (
    <div className="auth-main">
      <aside className="auth-visual">
        <img className="auth-visual-logo" src={logo} alt="" />
        <p className="auth-visual-title">{t("authVisual.title")}</p>
        <p className="auth-visual-text">{t("authVisual.text")}</p>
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
