import { useContext } from "react";
import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import CommissionRatesCard from "./CommissionRatesCard";

// The commissions of the platform on the sales of the agencies: its admin
// changes them, the employees of the app read them
const CommissionsApp = () => {
  const { t } = useTranslation("payments");
  const { user } = useContext(UserContext);

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("rates.title")}</Typography.Title>
      </div>
      <CommissionRatesCard isAdmin={user?.role === Roles.AdminApp} />
    </div>
  );
};

export default CommissionsApp;
