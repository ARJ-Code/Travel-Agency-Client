import { Typography } from "antd";
import logo from "../../assets/logo.jpg";

const AuthHeader = () => (
  <div className="auth-header">
    <img className="auth-logo" src={logo} alt="Jara Travel" />
    <Typography.Title level={2} style={{ margin: 0 }}>
      Travel Agency
    </Typography.Title>
  </div>
);

export default AuthHeader;
