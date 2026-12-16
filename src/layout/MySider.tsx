import { useLocation, useNavigate } from "react-router";
import logo from "../assets/logo.jpg";
import {
  ApartmentOutlined,
  DollarOutlined,
  QrcodeOutlined,
  WalletOutlined,
  IdcardOutlined,
  SettingOutlined,
  AuditOutlined,
  BankOutlined,
  CompassOutlined,
  CreditCardOutlined,
  EnvironmentOutlined,
  GiftOutlined,
  SendOutlined,
  ShopOutlined,
  TagOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
  TrophyOutlined,
  UserOutlined,
} from "@ant-design/icons";

import React, { FC, useContext } from "react";
import type { MenuProps } from "antd";
import { Menu } from "antd";
import { UserContext } from "../context/UserContext";
import { Roles } from "../types/auth";
import { isAgencyRole, isAppRole, panelOf } from "../common/roles";
import { useTranslation } from "react-i18next";

type MenuItem = Required<MenuProps>["items"][number];

// The menu of the agency and admin panels (the public site has a top bar).
// leaves use their route as key, so the menu highlights the current page;
// submenus use a "sub:" key
function getItem(
  label: React.ReactNode,
  key: string,
  icon?: React.ReactNode,
  children?: MenuItem[]
): MenuItem {
  return { key, icon, children, label } as MenuItem;
}

interface MySiderProps {
  collapsed: boolean;
  // called after navigating, e.g. to close the drawer on mobile
  onNavigate?: () => void;
}

const MySider: FC<MySiderProps> = ({ collapsed, onNavigate }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useContext(UserContext);

  const agencyMenu = (): MenuItem[] => {
    const manager =
      user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency;

    return [
      // every agency role sells tickets and sees the reserves of its agency
      getItem(t("sider.sellTickets"), "/agency/ticket", <TagsOutlined />),
      getItem(t("sider.reserves"), "/agency/reserve", <CreditCardOutlined />),
      getItem(t("sider.checkTicket"), "/agency/check-ticket", <QrcodeOutlined />),
      getItem(t("sider.agencyProfile"), "/agency/profile", <IdcardOutlined />),
      ...(manager
        ? [
            getItem(t("sider.offers"), "sub:agency-offers", <TagOutlined />, [
              getItem(t("sider.hotels"), "/agency/offer/hotel", <ApartmentOutlined />),
              getItem(
                t("sider.excursions"),
                "/agency/offer/excursion",
                <CompassOutlined />
              ),
              getItem(t("sider.flights"), "/agency/offer/flight", <SendOutlined />),
            ]),
            getItem(t("sider.packages"), "/agency/package", <GiftOutlined />),
            getItem(t("sider.balance"), "/agency/balance", <WalletOutlined />),
            getItem(t("sider.audit"), "/agency/audit", <AuditOutlined />),
          ]
        : []),
      ...(user?.role === Roles.AdminAgency
        ? [getItem(t("sider.users"), "/agency/users", <TeamOutlined />)]
        : []),
    ];
  };

  const appMenu = (): MenuItem[] => [
    getItem(t("sider.hotels"), "/app/hotel", <ApartmentOutlined />),
    getItem(t("sider.excursions"), "/app/excursion", <CompassOutlined />),
    getItem(t("sider.flights"), "/app/flight", <SendOutlined />),
    getItem(t("sider.places"), "/app/place", <EnvironmentOutlined />),
    getItem(t("sider.activities"), "/app/activity", <TrophyOutlined />),
    getItem(t("sider.facilities"), "/app/facility", <ToolOutlined />),
    getItem(t("sider.cities"), "/app/city", <BankOutlined />),
    getItem(t("sider.accounts"), "/app/accounts", <UserOutlined />),
    getItem(t("sider.agencies"), "/app/agencies", <ShopOutlined />),
    getItem(t("sider.audit"), "/app/audit", <AuditOutlined />),
    getItem(t("sider.settlements"), "/app/settlements", <DollarOutlined />),
    getItem(t("sider.settings"), "/app/settings", <SettingOutlined />),
    // the employees of the app, which only its admin registers
    ...(user?.role === Roles.AdminApp
      ? [getItem(t("sider.employees"), "/app/users", <TeamOutlined />)]
      : []),
  ];

  const items: MenuItem[] = isAgencyRole(user?.role)
    ? agencyMenu()
    : isAppRole(user?.role)
    ? appMenu()
    : [];

  const panel = panelOf(user?.role);

  return (
    <div className="sider">
      <div
        className={`sider-brand ${collapsed ? "sider-brand-collapsed" : ""}`}
        onClick={() => {
          navigate(panel?.home ?? "/");
          onNavigate?.();
        }}
      >
        <img className="sider-logo" src={logo} alt="Jara Travel" />
        {!collapsed && (
          <span className="sider-title">
            Jara Travel
            {panel && <small>{panel.name}</small>}
          </span>
        )}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        items={items}
        defaultOpenKeys={["sub:agency-offers"]}
        selectedKeys={[pathname]}
        onClick={({ key }) => {
          navigate(key);
          onNavigate?.();
        }}
      />
    </div>
  );
};

export default MySider;
