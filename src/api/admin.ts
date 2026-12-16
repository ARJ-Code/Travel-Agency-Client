import { QueryOptions } from "odata-query";
import { HttpMethods } from "../types/api";
import { AdminAgency, AdminUser, AdminUserForm, AuditEntry } from "../types/admin";
import { AgencyProfileForm } from "../types/agency";
import { PayoutAccount, Settlement } from "../types/settlements";
import { apiOdataWithToken, apiSingleOdataWithToken, apiWithToken } from "./fetch";

// the accounts of the platform for the users of the app: read them and switch
// them on and off
const accountController = <T>(controller: string) => {
  const get = (odataQuery: Partial<QueryOptions<T>>) =>
    apiOdataWithToken<T>(controller, odataQuery);
  const getById = (odataQuery: Partial<QueryOptions<T>>, id: string) =>
    apiSingleOdataWithToken<T>(`${controller}/${id}`, odataQuery);
  const setActive = (id: string, isActive: boolean) =>
    apiWithToken(`${controller}/${id}/activation`, { isActive }, HttpMethods.PATCH);

  return { get, getById, setActive };
};

// the users of the app also edit users and set their passwords: a new email,
// role or password ends the sessions of the user
export const adminUser = () => ({
  ...accountController<AdminUser>("adminUser"),
  update: (id: string, form: AdminUserForm) =>
    apiWithToken<AdminUserForm, AdminUser>(`adminUser/${id}`, form, HttpMethods.PUT),
  setPassword: (id: string, password: string) =>
    apiWithToken(`adminUser/${id}/password`, { password }, HttpMethods.POST),
});

// the users of the app approve or reject the agencies that wait for it; only
// the admin of the app edits an agency, the fields its users cannot included
export const adminAgency = () => ({
  ...accountController<AdminAgency>("adminAgency"),
  approve: (id: string) => apiWithToken(`adminAgency/${id}/approve`, {}, HttpMethods.POST),
  reject: (id: string, reason: string) =>
    apiWithToken(`adminAgency/${id}/reject`, { reason }, HttpMethods.POST),
  update: (id: string, form: AgencyProfileForm) =>
    apiWithToken<AgencyProfileForm, AdminAgency>(`adminAgency/${id}`, form, HttpMethods.PUT),
  // settles the agency now: the settlements it made (none if nothing to settle)
  settle: (id: string) =>
    apiWithToken<unknown, Settlement[]>(`adminAgency/${id}/settlements`, {}, HttpMethods.POST),
  payoutAccount: (id: string) =>
    apiWithToken<unknown, PayoutAccount>(`adminAgency/${id}/payout-account`, {}),
  // only the admin of the app: accepts a holder that is not the legal name
  verifyPayoutAccount: (id: string) =>
    apiWithToken<unknown, PayoutAccount>(
      `adminAgency/${id}/payout-account/verify`,
      {},
      HttpMethods.POST
    ),
});

// the users of the app read every entry; the admins and managers of an agency,
// the ones about it
export const adminAudit = () => ({
  get: (odataQuery: Partial<QueryOptions<AuditEntry>>) =>
    apiOdataWithToken<AuditEntry>("adminAudit", odataQuery),
});
