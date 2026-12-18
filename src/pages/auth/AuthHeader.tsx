import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import logo from "../../assets/logo.jpg";

const AuthHeader = () => {
  const { t } = useTranslation("auth");

  return (
    <div className="auth-header">
      <img className="auth-logo" src={logo} alt="Jara Travel" />
      <Typography.Title level={2} style={{ margin: 0 }}>
        {t("header.title")}
      </Typography.Title>
    </div>
  );
};

export default AuthHeader;
