import { QueryOptions } from "odata-query";
import { HttpMethods } from "../types/api";
import { AdminAgency, AdminUser, AuditEntry } from "../types/admin";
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

export const adminUser = () => accountController<AdminUser>("adminUser");

export const adminAgency = () => accountController<AdminAgency>("adminAgency");

// the users of the app read every entry; the admins and managers of an agency,
// the ones about it
export const adminAudit = () => ({
  get: (odataQuery: Partial<QueryOptions<AuditEntry>>) =>
    apiOdataWithToken<AuditEntry>("adminAudit", odataQuery),
});
