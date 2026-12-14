import {
  LoginOutlined,
  LogoutOutlined,
  MenuOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { FC, useContext } from "react";
import { UserContext } from "../context/UserProvider";
import { Button, Space, Typography } from "antd";
import logo from "../assets/logo.jpg";
import { useNavigate } from "react-router";

interface MyHeaderProps {
  isMobile: boolean;
  openMenu: () => void;
}

const MyHeader: FC<MyHeaderProps> = ({ isMobile, openMenu }) => {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();

  return (
    <div className="layout-header-content">
      {isMobile ? (
        <Space size={8}>
          <Button
            type="text"
            aria-label="Open menu"
            icon={<MenuOutlined />}
            onClick={openMenu}
          />
          <img
            className="header-logo"
            src={logo}
            alt="Jara Travel"
            onClick={() => navigate("/")}
          />
        </Space>
      ) : (
        <div />
      )}

      <Space size={isMobile ? 4 : 12}>
        {user && !isMobile && (
          <Typography.Text type="secondary">
            <UserOutlined /> {user.username}
          </Typography.Text>
        )}
        {user ? (
          <Button type="text" icon={<LogoutOutlined />} onClick={logout}>
            {!isMobile && "Logout"}
          </Button>
        ) : (
          <Button
            type="primary"
            icon={<LoginOutlined />}
            onClick={() => navigate("/auth/login")}
          >
            Login
          </Button>
        )}
      </Space>
    </div>
  );
};

export default MyHeader;
