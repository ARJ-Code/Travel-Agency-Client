import { FC, useContext } from "react";
import { Avatar, Button, Dropdown, MenuProps } from "antd";
import {
  AppstoreOutlined,
  CreditCardOutlined,
  GlobalOutlined,
  LogoutOutlined,
  TeamOutlined,
  UserOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router";
import { UserContext } from "../context/UserContext";
import { Roles } from "../types/auth";
import { isPanelPath, panelOf } from "../common/roles";
import { useTranslation } from "react-i18next";

// the right of both bars: Log in, or the user with their reserves and profile
// (tourists), their
// panel (agencies and admins) and Log out
const UserMenu: FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useTranslation();
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (!user)
    return (
      <Button type="primary" onClick={() => navigate("/auth/login")}>
        {t("userMenu.login")}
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
            label: t("userMenu.myReserves"),
          },
          {
            key: "/profile",
            icon: <UserOutlined />,
            label: t("userMenu.myProfile"),
          },
          {
            key: "/profile/travelers",
            icon: <TeamOutlined />,
            label: t("userMenu.myTravelers"),
          },
          {
            key: "/profile/payment-methods",
            icon: <WalletOutlined />,
            label: t("userMenu.myPaymentMethods"),
          },
        ]
      : []),
    ...(panel && !inPanel
      ? [{ key: panel.home, icon: <AppstoreOutlined />, label: panel.name }]
      : []),
    ...(inPanel
      ? [{ key: "/", icon: <GlobalOutlined />, label: t("userMenu.goToSite") }]
      : []),
    { type: "divider" as const },
    { key: "logout", icon: <LogoutOutlined />, label: t("userMenu.logout"), danger: true },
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
      <button className="user-menu" aria-label={t("userMenu.account")}>
        <Avatar size={32} className="user-menu-avatar">
          {user.name?.charAt(0).toUpperCase()}
        </Avatar>
        {!compact && <span className="user-menu-name">{user.name}</span>}
      </button>
    </Dropdown>
  );
};

export default UserMenu;
