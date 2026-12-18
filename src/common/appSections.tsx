import {
  ApartmentOutlined,
  AuditOutlined,
  BankOutlined,
  CompassOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  LineChartOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  InboxOutlined,
  PercentageOutlined,
  SafetyCertificateOutlined,
  SendOutlined,
  ShopOutlined,
  TeamOutlined,
  ToolOutlined,
  TransactionOutlined,
  TrophyOutlined,
  UserOutlined,
  CarryOutOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { TFunction } from "i18next";
import { Roles } from "../types/auth";
import { PanelSection } from "./SectionLayout";

export type AppSectionKey = "overview" | "services" | "catalog" | "accounts" | "finance";
export type AppSection = PanelSection<AppSectionKey>;

// The sections of the admin panel of the platform and their pages, for a
// role: the submenus of MySider and the nav over the pages of each one
// (AppRouter). Every page is its own route and holds at most one table.
export const appSections = (t: TFunction, role: Roles | undefined): AppSection[] => [
  {
    key: "overview",
    title: t("sider.groups.overview"),
    icon: <DashboardOutlined />,
    links: [{ to: "/app/overview/dashboard", label: t("sider.dashboard"), icon: <LineChartOutlined /> }],
  },
  {
    key: "services",
    title: t("sider.groups.services"),
    icon: <CarryOutOutlined />,
    links: [
      { to: "/app/services/hotels", label: t("sider.hotels"), icon: <ApartmentOutlined /> },
      { to: "/app/services/excursions", label: t("sider.excursions"), icon: <CompassOutlined /> },
      { to: "/app/services/flights", label: t("sider.flights"), icon: <SendOutlined /> },
    ],
  },
  {
    key: "catalog",
    title: t("sider.groups.catalog"),
    icon: <DatabaseOutlined />,
    links: [
      { to: "/app/catalog/places", label: t("sider.places"), icon: <EnvironmentOutlined /> },
      { to: "/app/catalog/cities", label: t("sider.cities"), icon: <BankOutlined /> },
      { to: "/app/catalog/activities", label: t("sider.activities"), icon: <TrophyOutlined /> },
      { to: "/app/catalog/facilities", label: t("sider.facilities"), icon: <ToolOutlined /> },
    ],
  },
  {
    key: "accounts",
    title: t("sider.groups.accounts"),
    icon: <TeamOutlined />,
    links: [
      { to: "/app/accounts/users", label: t("sider.accounts"), icon: <UserOutlined /> },
      { to: "/app/accounts/agencies", label: t("sider.agencies"), icon: <ShopOutlined /> },
      // the employees of the app, which only its admin registers
      ...(role === Roles.AdminApp
        ? [
            {
              to: "/app/accounts/employees",
              label: t("sider.employees"),
              icon: <SafetyCertificateOutlined />,
            },
          ]
        : []),
      { to: "/app/accounts/audit", label: t("sider.audit"), icon: <AuditOutlined /> },
    ],
  },
  {
    key: "finance",
    title: t("sider.groups.finance"),
    icon: <DollarOutlined />,
    links: [
      {
        to: "/app/finance/settlements",
        label: t("sider.settlements"),
        icon: <TransactionOutlined />,
      },
      { to: "/app/finance/requests", label: t("sider.settlementRequests"), icon: <InboxOutlined /> },
      { to: "/app/finance/fee", label: t("sider.registrationFee"), icon: <WalletOutlined /> },
      {
        to: "/app/finance/commissions",
        label: t("sider.commissions"),
        icon: <PercentageOutlined />,
      },
    ],
  },
];
