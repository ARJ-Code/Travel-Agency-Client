import { useLocation, useNavigate } from "react-router";
import logo from "../assets/logo.jpg";
import {
  ApartmentOutlined,
  BankOutlined,
  CompassOutlined,
  CreditCardOutlined,
  EnvironmentOutlined,
  GiftOutlined,
  SendOutlined,
  TagOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
  TrophyOutlined,
} from "@ant-design/icons";

import React, { FC, useContext } from "react";
import type { MenuProps } from "antd";
import { Menu } from "antd";
import { UserContext } from "../context/UserContext";
import { Roles } from "../types/auth";
import { isAgencyRole, isAppRole, panelOf } from "../common/roles";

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
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useContext(UserContext);

  const agencyMenu = (): MenuItem[] => {
    const manager =
      user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency;

    return [
      // every agency role sells tickets and sees the reserves of its agency
      getItem("Sell tickets", "/agency/ticket", <TagsOutlined />),
      getItem("Reserves", "/agency/reserve", <CreditCardOutlined />),
      ...(manager
        ? [
            getItem("Offers", "sub:agency-offers", <TagOutlined />, [
              getItem("Hotels", "/agency/offer/hotel", <ApartmentOutlined />),
              getItem(
                "Excursions",
                "/agency/offer/excursion",
                <CompassOutlined />
              ),
              getItem("Flights", "/agency/offer/flight", <SendOutlined />),
            ]),
            getItem("Packages", "/agency/package", <GiftOutlined />),
          ]
        : []),
      ...(user?.role === Roles.AdminAgency
        ? [getItem("Users", "/agency/users", <TeamOutlined />)]
        : []),
    ];
  };

  const appMenu = (): MenuItem[] => [
    getItem("Hotels", "/app/hotel", <ApartmentOutlined />),
    getItem("Excursions", "/app/excursion", <CompassOutlined />),
    getItem("Flights", "/app/flight", <SendOutlined />),
    getItem("Places", "/app/place", <EnvironmentOutlined />),
    getItem("Activities", "/app/activity", <TrophyOutlined />),
    getItem("Facilities", "/app/facility", <ToolOutlined />),
    getItem("Cities", "/app/city", <BankOutlined />),
    ...(user?.role === Roles.AdminApp
      ? [getItem("Users", "/app/users", <TeamOutlined />)]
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
