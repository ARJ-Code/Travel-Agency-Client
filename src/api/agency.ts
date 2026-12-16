import { QueryOptions } from "odata-query";
import { HttpMethods } from "../types/api";
import {
  AgencyContactForm,
  AgencyDocument,
  AgencyDocumentsForm,
  AgencyDocumentType,
  AgencyFee,
  AgencyFeeChange,
  AgencyFeeForm,
  AgencyProfile,
  AgencyRegistration,
  PublicAgency,
  UploadedAgencyDocument,
} from "../types/agency";
import {
  AgencyCharge,
  CancellationTier,
  PaymentOptions,
  SavedPaymentMethod,
} from "../types/payments";
import {
  Balance,
  LedgerEntry,
  PayoutAccount,
  PayoutAccountForm,
  Settlement,
} from "../types/settlements";
import {
  apiDownload,
  apiFormNoToken,
  apiNoToken,
  apiOdataWithToken,
  apiWithToken,
} from "./fetch";

// the fee of the platform for registering an agency: anyone reads the
// current one, the admin of the app changes it, and the users of the app read
// its history
export const agencyFee = () => ({
  get: () => apiNoToken<unknown, AgencyFee>("Settings/agency-fee", {}),
  update: (form: AgencyFeeForm) =>
    apiWithToken<AgencyFeeForm, AgencyFee>("Settings/agency-fee", form, HttpMethods.PUT),
  history: (odataQuery: Partial<QueryOptions<AgencyFeeChange>>) =>
    apiOdataWithToken<AgencyFeeChange>("Settings/agency-fee/history", odataQuery),
});

// the documents of an agency for its approval: uploaded without a session
// (while registering, or before POST Agency/me/documents), read with one (the users of the app read every one, the
// agency users the ones of their agency)
export const agencyDocument = () => ({
  upload: (file: File, type: AgencyDocumentType) => {
    const data = new FormData();
    data.append("file", file);
    data.append("type", type);
    return apiFormNoToken<UploadedAgencyDocument>("AgencyDocument", data);
  },
  get: (odataQuery: Partial<QueryOptions<AgencyDocument>>) =>
    apiOdataWithToken<AgencyDocument>("AgencyDocument", odataQuery),
});

// the agency of the user (me) and the public page of an agency
export const agency = () => ({
  me: () => apiWithToken<unknown, AgencyProfile>("Agency/me", {}),
  updateMe: (form: AgencyContactForm) =>
    apiWithToken<AgencyContactForm, AgencyProfile>("Agency/me", form, HttpMethods.PUT),
  // while it is not approved: documents uploaded with agencyDocument().upload
  attachDocuments: (documentIds: string[]) =>
    apiWithToken<AgencyDocumentsForm, unknown>(
      "Agency/me/documents",
      { documentIds },
      HttpMethods.POST
    ),
  // a rejected agency, fixed, waits for a new review (its admin)
  resubmit: () =>
    apiWithToken<unknown, AgencyRegistration>("Agency/me/resubmit", {}, HttpMethods.POST),
  getPublic: (id: string) => apiNoToken<unknown, PublicAgency>(`Agency/${id}`, {}),
  // the cancellation policy of its new reserves (no tiers: the platform's)
  setCancellationPolicy: (tiers: CancellationTier[]) =>
    apiWithToken<{ tiers: CancellationTier[] }, AgencyProfile>(
      "Agency/me/cancellation-policy",
      { tiers },
      HttpMethods.PUT
    ),
});

// the registration fee of an approved agency, paid by its admin with a saved
// method or Stripe.js (409 if there is nothing to pay; each payment cancels
// the previous pending one); the confirmation answers the profile
export const agencyFeePayment = () => ({
  create: (options: PaymentOptions = { savePaymentMethod: false }) =>
    apiWithToken<PaymentOptions, AgencyCharge>("Agency/me/fee/payment", options, HttpMethods.POST),
  confirm: () =>
    apiWithToken<unknown, AgencyProfile>("Agency/me/fee/confirm", {}, HttpMethods.POST),
  receipt: () => apiDownload("Agency/me/fee/receipt", "registration-fee.pdf"),
});

// the money of the agency with the platform: its balance, the movements, the
// settlements (it pays the ones it owes with Stripe.js) and where the platform
// pays it
export const agencyBalance = () => ({
  get: () => apiWithToken<unknown, Balance>("Agency/me/balance", {}),
  requestSettlement: () =>
    apiWithToken("Agency/me/settlements/request", {}, HttpMethods.POST),
  paySettlement: (id: string, options: PaymentOptions = { savePaymentMethod: false }) =>
    apiWithToken<PaymentOptions, AgencyCharge>(
      `Agency/me/settlements/${id}/payment`,
      options,
      HttpMethods.POST
    ),
  confirmSettlement: (id: string) =>
    apiWithToken<unknown, Settlement>(`Agency/me/settlements/${id}/confirm`, {}, HttpMethods.POST),
  // 204 (no value) while it has none
  payoutAccount: () => apiWithToken<unknown, PayoutAccount>("Agency/me/payout-account", {}),
  setPayoutAccount: (form: PayoutAccountForm) =>
    apiWithToken<PayoutAccountForm, PayoutAccount>(
      "Agency/me/payout-account",
      form,
      HttpMethods.PUT
    ),
});

// the payment methods the agency saved in Stripe paying its fee or its
// settlements (only their labels), for its admin
export const agencyPaymentMethods = () => ({
  get: () => apiWithToken<unknown, SavedPaymentMethod[]>("Agency/me/payment-methods", {}),
  remove: (id: string) => apiWithToken(`Agency/me/payment-methods/${id}`, {}, HttpMethods.DELETE),
  setDefault: (id: string) =>
    apiWithToken(`Agency/me/payment-methods/${id}/default`, {}, HttpMethods.POST),
});

// the movements (/Ledger) and settlements (/Settlement) of an agency, or of
// every agency for the users of the app
export const ledger = () => ({
  get: (odataQuery: Partial<QueryOptions<LedgerEntry>>) =>
    apiOdataWithToken<LedgerEntry>("Ledger", odataQuery),
});

export const settlement = () => ({
  get: (odataQuery: Partial<QueryOptions<Settlement>>) =>
    apiOdataWithToken<Settlement>("Settlement", odataQuery),
  receipt: (id: string) => apiDownload(`Settlement/${id}/receipt`, `settlement-${id}.pdf`),
  // the transfer the platform made to a PayoutPending one (users of the app)
  markPaid: (id: string, reference: string) =>
    apiWithToken<{ reference: string }, Settlement>(
      `Settlement/${id}/paid`,
      { reference },
      HttpMethods.POST
    ),
});
