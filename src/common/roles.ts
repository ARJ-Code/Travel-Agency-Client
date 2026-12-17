import { Roles } from "../types/auth";
import i18n from "../i18n";

export const isAgencyRole = (role?: Roles) =>
  role === Roles.AdminAgency ||
  role === Roles.ManagerAgency ||
  role === Roles.EmployeeAgency;

export const isAppRole = (role?: Roles) =>
  role === Roles.AdminApp || role === Roles.EmployeeApp;

// the panel of a role and its first page; tourists have none
export const panelOf = (role?: Roles) => {
  if (isAgencyRole(role)) return { name: i18n.t("panel.agency"), home: "/agency/sales/tickets" };
  if (isAppRole(role)) return { name: i18n.t("panel.admin"), home: "/app/overview/dashboard" };
  return undefined;
};

export const isPanelPath = (pathname: string) =>
  pathname.startsWith("/agency") || pathname.startsWith("/app");
