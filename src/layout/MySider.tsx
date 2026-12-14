import { useNavigate } from "react-router";
import logo from "../assets/logo.jpg";

import React, { FC, useContext } from "react";
import { ApartmentOutlined, AppstoreOutlined, BankOutlined, CompassOutlined, CreditCardOutlined, EnvironmentOutlined, GiftOutlined, HomeOutlined, SendOutlined, SettingOutlined, ShopOutlined, TagOutlined, TagsOutlined, TeamOutlined, ToolOutlined, TrophyOutlined } from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Image, Menu } from "antd";
import { UserContext } from "../context/UserProvider";
import { Roles } from "../types/auth";

type MenuItem = Required<MenuProps>["items"][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
  onClick?: () => void
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
    onClick,
  } as MenuItem;
}

interface MyHeaderProps {
  collapsed: boolean;
}

const MySider: FC<MyHeaderProps> = ({ collapsed }) => {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const items: MenuItem[] = [
    getItem("Home", "1", <HomeOutlined />, undefined, () => navigate("/")),
    getItem("Services", "sub1", <AppstoreOutlined />, [
      getItem("Hotel", "2", <ApartmentOutlined />, undefined, () =>
        navigate("/service/hotel")
      ),
      getItem("Excursion", "3", <CompassOutlined />, undefined, () =>
        navigate("/service/excursion")
      ),
      getItem("Flight", "4", <SendOutlined />, undefined, () =>
        navigate("/service/flight")
      ),
    ]),
    getItem("Offers", "sub2", <TagOutlined />, [
      getItem("Hotel", "5", <ApartmentOutlined />, undefined, () =>
        navigate("/offer/hotel")
      ),
      getItem("Excursion", "6", <CompassOutlined />, undefined, () =>
        navigate("/offer/excursion")
      ),
      getItem("Flight", "7", <SendOutlined />, undefined, () =>
        navigate("/offer/flight")
      ),
    ]),
    getItem("Packages", "20", <GiftOutlined />, undefined, () =>
      navigate("/package")
    ),
  ];

  const touristMenu = (): MenuItem => {
    return getItem(
      "My Reserves",
      "23",
      <CreditCardOutlined />,
      undefined,
      () => navigate("/reserve")
    );
  };

  const agencyMenu = (): MenuItem => {
    const agencyAdmin: MenuItem[] =
      user?.role === Roles.AdminAgency
        ? [
            getItem("Users", "8", <TeamOutlined />, undefined, () =>
              navigate("/agency/users")
            ),
          ]
        : [];

    const agencyManager: MenuItem[] =
      user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency
        ? [
            getItem("Offers", "sub3", <TagOutlined />, [
              getItem("Hotel", "9", <ApartmentOutlined />, undefined, () =>
                navigate("/agency/offer/hotel")
              ),
              getItem("Excursion", "10", <CompassOutlined />, undefined, () =>
                navigate("/agency/offer/excursion")
              ),
              getItem("Flight", "11", <SendOutlined />, undefined, () =>
                navigate("/agency/offer/flight")
              ),
            ]),
            getItem(
              "Packages",
              "12",
              <GiftOutlined />,
              undefined,
              () => navigate("/agency/package")
            ),
            getItem(
              "Reserves",
              "23",
              <CreditCardOutlined />,
              undefined,
              () => navigate("/agency/reserve")
            ),
          ]
        : [];

    const agency: MenuItem = getItem(
      "Agency",
      "sub4",
      <ShopOutlined />,
      [
        getItem(
          "Ticket",
          "13",
          <TagsOutlined />,
          undefined,
          () => navigate("/agency/ticket")
        ),
      ]
        .concat(agencyManager)
        .concat(agencyAdmin)
    );
    return agency;
  };

  const appMenu = (): MenuItem => {
    const appAdmin: MenuItem[] =
      user?.role === Roles.AdminApp
        ? [
            getItem("Users", "14", <TeamOutlined />, undefined, () =>
              navigate("/app/users")
            ),
          ]
        : [];

    const app: MenuItem = getItem(
      "App",
      "sub4",
      <SettingOutlined />,
      [
        getItem("Services", "sub5", <AppstoreOutlined />, [
          getItem("Hotels", "15", <ApartmentOutlined />, undefined, () =>
            navigate("/app/hotel")
          ),
          getItem("Excursions", "16", <CompassOutlined />, undefined, () =>
            navigate("/app/excursion")
          ),
          getItem("Flights", "17", <SendOutlined />, undefined, () =>
            navigate("/app/flight")
          ),
          getItem("Places", "18", <EnvironmentOutlined />, undefined, () =>
            navigate("/app/place")
          ),
          getItem("Activities", "19", <TrophyOutlined />, undefined, () =>
            navigate("/app/activity")
          ),
          getItem(
            "Facilities",
            "21",
            <ToolOutlined />,
            undefined,
            () => navigate("/app/facility")
          ),
          getItem("Cities", "22", <BankOutlined />, undefined, () =>
            navigate("/app/city")
          ),
        ]),
      ].concat(appAdmin)
    );

    return app;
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
    <div>
      <div
        className="center-content"
        style={collapsed ? { margin: "10px" } : { margin: "20px" }}
      >
        <Image
          className="layout-logo logo"
          width={collapsed ? "100%" : "60%"}
          height={collapsed ? "100%" : "60%"}
          src={logo}
          preview={false}
        />
      </div>
      {!collapsed && (
        <a href="https://github.com/Jara-Devs">
          <div
            className="center-content mt-10 mb-10"
            style={{ color: "white" }}
          >
            <h1>Jara-Travel</h1>
          </div>
        </a>
      )}
      <Menu
        theme="dark"
        defaultSelectedKeys={["1"]}
        mode="inline"
        items={items}
        inlineCollapsed={collapsed}
      />
    </div>
  );
};

export default MySider;
