import i18n from "../i18n";
import { Roles } from "../types/auth";

// the roles of the accounts, as the lists and their filters write them
export const roleLabel = (role: Roles) => i18n.t(`roles.${role}`);

export const accountRoles = [
  Roles.Tourist,
  Roles.AdminAgency,
  Roles.ManagerAgency,
  Roles.EmployeeAgency,
  Roles.AdminApp,
  Roles.EmployeeApp,
];

export const roleColor: Record<string, string> = {
  [Roles.Tourist]: "blue",
  [Roles.AdminAgency]: "gold",
  [Roles.ManagerAgency]: "orange",
  [Roles.EmployeeAgency]: "green",
  [Roles.AdminApp]: "purple",
  [Roles.EmployeeApp]: "magenta",
};
