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
});
