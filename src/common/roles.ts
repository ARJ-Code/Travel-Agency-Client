import { Roles } from "../types/auth";

export const isAgencyRole = (role?: Roles) =>
  role === Roles.AdminAgency ||
  role === Roles.ManagerAgency ||
  role === Roles.EmployeeAgency;

export const isAppRole = (role?: Roles) =>
  role === Roles.AdminApp || role === Roles.EmployeeApp;

// the panel of a role and its first page; tourists have none
export const panelOf = (role?: Roles) => {
  if (isAgencyRole(role)) return { name: "Agency panel", home: "/agency/ticket" };
  if (isAppRole(role)) return { name: "Admin panel", home: "/app/hotel" };
  return undefined;
};

export const isPanelPath = (pathname: string) =>
  pathname.startsWith("/agency") || pathname.startsWith("/app");
