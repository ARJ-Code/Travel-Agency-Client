import { QueryOptions } from "odata-query";
import { HttpMethods } from "../types/api";
import { UserIdentityForm } from "../types/auth";
import { TouristProfile, TouristProfileForm, Traveler } from "../types/tourist";
import { SavedPaymentMethod } from "../types/payments";
import { apiOdataWithToken, apiSingleOdataWithToken, apiWithToken } from "./fetch";

// the data of the logged tourist
export const touristProfile = () => ({
  get: () => apiWithToken<unknown, TouristProfile>("tourist/me", {}),
  update: (form: TouristProfileForm) =>
    apiWithToken<TouristProfileForm, TouristProfile>("tourist/me", form, HttpMethods.PUT),
});

// the travelers saved by the logged tourist (the API gives only theirs)
export const traveler = () => {
  const controller = "traveler";

  return {
    get: (odataQuery: Partial<QueryOptions<Traveler>>) =>
      apiOdataWithToken<Traveler>(controller, odataQuery),
    getById: (odataQuery: Partial<QueryOptions<Traveler>>, id: string) =>
      apiSingleOdataWithToken<Traveler>(`${controller}/${id}`, odataQuery),
    create: (form: UserIdentityForm) => apiWithToken(controller, form, HttpMethods.POST),
    edit: (form: UserIdentityForm, id: string) =>
      apiWithToken(`${controller}/${id}`, form, HttpMethods.PUT),
    remove: (id: string) => apiWithToken(`${controller}/${id}`, {}, HttpMethods.DELETE),
  };
};

// the payment methods the tourist saved in Stripe (only their labels), the
// default one first
export const paymentMethods = () => ({
  get: () => apiWithToken<unknown, SavedPaymentMethod[]>("tourist/me/payment-methods", {}),
  remove: (id: string) =>
    apiWithToken(`tourist/me/payment-methods/${id}`, {}, HttpMethods.DELETE),
  setDefault: (id: string) =>
    apiWithToken(`tourist/me/payment-methods/${id}/default`, {}, HttpMethods.POST),
});
