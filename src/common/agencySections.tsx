import {
  ApartmentOutlined,
  AppstoreOutlined,
  BankOutlined,
  CalendarOutlined,
  DashboardOutlined,
  LineChartOutlined,
  DollarOutlined,
  SettingOutlined,
  AuditOutlined,
  CompassOutlined,
  CreditCardOutlined,
  FileProtectOutlined,
  FileTextOutlined,
  GiftOutlined,
  GlobalOutlined,
  IdcardOutlined,
  QrcodeOutlined,
  SendOutlined,
  ShopOutlined,
  TagsOutlined,
  TeamOutlined,
  TransactionOutlined,
  UnorderedListOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { TFunction } from "i18next";
import { Roles } from "../types/auth";
import { PanelSection } from "./SectionLayout";

export type AgencySectionKey =
  | "overview"
  | "sales"
  | "reserves"
  | "catalog"
  | "finance"
  | "settings";

export type AgencySection = PanelSection<AgencySectionKey>;

// The sections of the agency panel and their pages, for a role: the submenus
// of MySider and the nav over the pages of each one (AgencyRouter). Every page is
// its own route and holds at most one table. approved: the cancellation
// policy only exists for an approved agency.
export const agencySections = (
  t: TFunction,
  role: Roles | undefined,
  approved: boolean
): AgencySection[] => {
  const manager = role === Roles.AdminAgency || role === Roles.ManagerAgency;
  const admin = role === Roles.AdminAgency;

  const sections: AgencySection[] = [
    // every agency role sells, checks tickets and sees the reserves
    {
      key: "sales",
      title: t("sider.groups.sales"),
      icon: <DollarOutlined />,
      links: [
        { to: "/agency/sales/tickets", label: t("sider.sellTickets"), icon: <TagsOutlined /> },
        { to: "/agency/sales/check", label: t("sider.checkTicket"), icon: <QrcodeOutlined /> },
      ],
    },
    {
      key: "reserves",
      title: t("sider.groups.reserves"),
      icon: <CalendarOutlined />,
      links: [
        { to: "/agency/reserves/counter", label: t("sider.counterReserves"), icon: <ShopOutlined /> },
        { to: "/agency/reserves/online", label: t("sider.onlineReserves"), icon: <GlobalOutlined /> },
      ],
    },
  ];

  // the dashboard of the agency: its admin and managers (its employees only sell)
  if (manager)
    sections.unshift({
      key: "overview",
      title: t("sider.groups.overview"),
      icon: <DashboardOutlined />,
      links: [{ to: "/agency/overview/dashboard", label: t("sider.dashboard"), icon: <LineChartOutlined /> }],
    });

  if (manager)
    sections.push(
      {
        key: "catalog",
        title: t("sider.groups.catalog"),
        icon: <AppstoreOutlined />,
        links: [
          { to: "/agency/catalog/hotels", label: t("sider.hotels"), icon: <ApartmentOutlined /> },
          { to: "/agency/catalog/excursions", label: t("sider.excursions"), icon: <CompassOutlined /> },
          { to: "/agency/catalog/flights", label: t("sider.flights"), icon: <SendOutlined /> },
          { to: "/agency/catalog/packages", label: t("sider.packages"), icon: <GiftOutlined /> },
        ],
      },
      {
        key: "finance",
        title: t("sider.groups.finance"),
        icon: <BankOutlined />,
        links: [
          { to: "/agency/finance/balance", label: t("sider.balance"), icon: <WalletOutlined /> },
          {
            to: "/agency/finance/settlements",
            label: t("sider.settlements"),
            icon: <TransactionOutlined />,
          },
          { to: "/agency/finance/ledger", label: t("sider.ledger"), icon: <UnorderedListOutlined /> },
          ...(admin
            ? [
                {
                  to: "/agency/finance/payment-methods",
                  label: t("sider.paymentMethods"),
                  icon: <CreditCardOutlined />,
                },
              ]
            : []),
        ],
      }
    );

  sections.push({
    key: "settings",
    title: t("sider.groups.agency"),
    icon: <SettingOutlined />,
    links: [
      { to: "/agency/settings/profile", label: t("sider.profile"), icon: <IdcardOutlined /> },
      ...(approved
        ? [
            {
              to: "/agency/settings/cancellation",
              label: t("sider.cancellation"),
              icon: <FileProtectOutlined />,
            },
          ]
        : []),
      { to: "/agency/settings/documents", label: t("sider.documents"), icon: <FileTextOutlined /> },
      ...(admin
        ? [{ to: "/agency/settings/users", label: t("sider.users"), icon: <TeamOutlined /> }]
        : []),
      ...(manager
        ? [{ to: "/agency/settings/audit", label: t("sider.audit"), icon: <AuditOutlined /> }]
        : []),
    ],
  });

  return sections;
};
