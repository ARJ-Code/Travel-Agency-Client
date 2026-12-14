import { useLocation, useNavigate } from "react-router";
import logo from "../assets/logo.jpg";
import {
  ApartmentOutlined,
  AppstoreOutlined,
  BankOutlined,
  CompassOutlined,
  CreditCardOutlined,
  EnvironmentOutlined,
  GiftOutlined,
  HomeOutlined,
  SendOutlined,
  SettingOutlined,
  ShopOutlined,
  TagOutlined,
  TagsOutlined,
  TeamOutlined,
  ToolOutlined,
  TrophyOutlined,
} from "@ant-design/icons";

import React, { FC, useContext } from "react";
import type { MenuProps } from "antd";
import { Menu } from "antd";
import { UserContext } from "../context/UserProvider";
import { Roles } from "../types/auth";

type MenuItem = Required<MenuProps>["items"][number];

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

  const items: MenuItem[] = [
    getItem("Home", "/", <HomeOutlined />),
    getItem("Services", "sub:services", <AppstoreOutlined />, [
      getItem("Hotel", "/service/hotel", <ApartmentOutlined />),
      getItem("Excursion", "/service/excursion", <CompassOutlined />),
      getItem("Flight", "/service/flight", <SendOutlined />),
    ]),
    getItem("Offers", "sub:offers", <TagOutlined />, [
      getItem("Hotel", "/offer/hotel", <ApartmentOutlined />),
      getItem("Excursion", "/offer/excursion", <CompassOutlined />),
      getItem("Flight", "/offer/flight", <SendOutlined />),
    ]),
    getItem("Packages", "/package", <GiftOutlined />),
  ];

  const touristMenu = (): MenuItem =>
    getItem("My Reserves", "/reserve", <CreditCardOutlined />);

  const agencyMenu = (): MenuItem => {
    const agencyAdmin: MenuItem[] =
      user?.role === Roles.AdminAgency
        ? [getItem("Users", "/agency/users", <TeamOutlined />)]
        : [];

    const agencyManager: MenuItem[] =
      user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency
        ? [
            getItem("Offers", "sub:agency-offers", <TagOutlined />, [
              getItem("Hotel", "/agency/offer/hotel", <ApartmentOutlined />),
              getItem(
                "Excursion",
                "/agency/offer/excursion",
                <CompassOutlined />
              ),
              getItem("Flight", "/agency/offer/flight", <SendOutlined />),
            ]),
            getItem("Packages", "/agency/package", <GiftOutlined />),
          ]
        : [];

    return getItem(
      "Agency",
      "sub:agency",
      <ShopOutlined />,
      // every agency role sells tickets and sees the reserves of its agency
      [
        getItem("Ticket", "/agency/ticket", <TagsOutlined />),
        getItem("Reserves", "/agency/reserve", <CreditCardOutlined />),
      ]
        .concat(agencyManager)
        .concat(agencyAdmin)
    );
  };

  const appMenu = (): MenuItem => {
    const appAdmin: MenuItem[] =
      user?.role === Roles.AdminApp
        ? [getItem("Users", "/app/users", <TeamOutlined />)]
        : [];

    return getItem(
      "App",
      "sub:app",
      <SettingOutlined />,
      [
        getItem("Services", "sub:app-services", <AppstoreOutlined />, [
          getItem("Hotels", "/app/hotel", <ApartmentOutlined />),
          getItem("Excursions", "/app/excursion", <CompassOutlined />),
          getItem("Flights", "/app/flight", <SendOutlined />),
          getItem("Places", "/app/place", <EnvironmentOutlined />),
          getItem("Activities", "/app/activity", <TrophyOutlined />),
          getItem("Facilities", "/app/facility", <ToolOutlined />),
          getItem("Cities", "/app/city", <BankOutlined />),
        ]),
      ].concat(appAdmin)
    );
  };

  if (
    user?.role === Roles.AdminAgency ||
    user?.role === Roles.ManagerAgency ||
    user?.role === Roles.EmployeeAgency
  )
    items.push(agencyMenu());

  if (user?.role === Roles.AdminApp || user?.role === Roles.EmployeeApp)
    items.push(appMenu());

  if (user?.role === Roles.Tourist) items.push(touristMenu());

  return (
    <div className="sider">
      <div
        className={`sider-brand ${collapsed ? "sider-brand-collapsed" : ""}`}
        onClick={() => {
          navigate("/");
          onNavigate?.();
        }}
      >
        <img className="sider-logo" src={logo} alt="Jara Travel" />
        {!collapsed && <span className="sider-title">Jara Travel</span>}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        items={items}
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
