import { HttpMethods } from "../types/api";
import {
  AgencyRegisterForm,
  LoginForm,
  TouristRegisterForm,
  User,
  UserSystem,
  UserSystemFormType,
} from "../types/auth";
import {
  apiNoToken,
  apiWithToken,
  apiSingleOdataWithToken,
  apiOdataWithToken,
} from "./fetch";
import { QueryOptions } from "odata-query";
import { UserAgency, UserAgencyEditForm, UserAgencyFormType } from "../types/auth";

export const authService = () => {
  function method<T>(data: T, endpoint: string) {
    return apiNoToken<T, User>(`auth/${endpoint}`, data, HttpMethods.POST);
  }

  const login = (data: LoginForm) => method<LoginForm>(data, "login");
  // the agency waits for the approval of the app, but its admin is logged in
  // right away (its session is the one of the login of an agency user)
  const registerAgency = (data: AgencyRegisterForm) =>
    method<AgencyRegisterForm>(data, "register/agency");
  const registerTourist = (data: TouristRegisterForm) =>
    method<TouristRegisterForm>(data, "register/tourist");
  const renew = () =>
    apiWithToken<unknown, User>("auth/renew", {}, HttpMethods.POST);

  return { login, registerAgency, registerTourist, renew };
};

export const usersController = <T1, T2>(controller: string) => {
  const get = (odataQuery: Partial<QueryOptions<T1>>) =>
    apiOdataWithToken<T1>(controller, odataQuery);
  const getById = (odataQuery: Partial<QueryOptions<T1>>, id: number) =>
    apiSingleOdataWithToken<T1>(`${controller}/${id}`, odataQuery);

  const create = (form: T2) => apiWithToken(controller, form, HttpMethods.POST);
  const remove = (id: string) =>
    apiWithToken(`${controller}/${id}`, {}, HttpMethods.DELETE);

  return { get, getById, create, remove };
};

// the admin of an agency also switches, edits and sets the password of its
// managers and employees: a new email, role or password ends their sessions
export const userAgency = () => ({
  ...usersController<UserAgency, UserAgencyFormType>("userAgency"),
  setActive: (id: string, isActive: boolean) =>
    apiWithToken(`userAgency/${id}/activation`, { isActive }, HttpMethods.PATCH),
  update: (id: string, form: UserAgencyEditForm) =>
    apiWithToken(`userAgency/${id}`, form, HttpMethods.PUT),
  setPassword: (id: string, password: string) =>
    apiWithToken(`userAgency/${id}/password`, { password }, HttpMethods.POST),
});

export const userSystem = () =>
  usersController<UserSystem, UserSystemFormType>("userApp");
