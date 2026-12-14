import { FC, useContext } from "react";
import { Avatar, Button, Dropdown, MenuProps } from "antd";
import {
  AppstoreOutlined,
  CreditCardOutlined,
  GlobalOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router";
import { UserContext } from "../context/UserContext";
import { Roles } from "../types/auth";
import { isPanelPath, panelOf } from "../common/roles";

// the right of both bars: Log in, or the user with their reserves, their
// panel (agencies and admins) and Log out
const UserMenu: FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (!user)
    return (
      <Button type="primary" onClick={() => navigate("/auth/login")}>
        Log in
      </Button>
    );

  const panel = panelOf(user.role);
  const inPanel = isPanelPath(pathname);

  const items: MenuProps["items"] = [
    ...(user.role === Roles.Tourist
      ? [
          {
            key: "/reserve",
            icon: <CreditCardOutlined />,
            label: "My reserves",
          },
        ]
      : []),
    ...(panel && !inPanel
      ? [{ key: panel.home, icon: <AppstoreOutlined />, label: panel.name }]
      : []),
    ...(inPanel
      ? [{ key: "/", icon: <GlobalOutlined />, label: "Go to the site" }]
      : []),
    { type: "divider" as const },
    { key: "logout", icon: <LogoutOutlined />, label: "Log out", danger: true },
  ];

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      menu={{
        items,
        onClick: ({ key }) => {
          if (key === "logout") {
            logout();
            navigate("/");
          } else navigate(key);
        },
      }}
    >
      <button className="user-menu" aria-label="Account">
        <Avatar size={32} className="user-menu-avatar">
          {user.name?.charAt(0).toUpperCase()}
        </Avatar>
        {!compact && <span className="user-menu-name">{user.name}</span>}
      </button>
    </Dropdown>
  );
};

export default UserMenu;
