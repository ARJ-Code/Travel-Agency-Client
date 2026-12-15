// the agencies: their registration, approval, profile, documents and the fee
// of the platform for registering one

export type AgencyStatus = "Pending" | "Approved" | "Rejected";

export const agencyStatuses: AgencyStatus[] = ["Pending", "Approved", "Rejected"];

export type AgencyDocumentType =
  | "License"
  | "RegistrationCertificate"
  | "TaxCertificate"
  | "Other";

export const agencyDocumentTypes: AgencyDocumentType[] = [
  "License",
  "RegistrationCertificate",
  "TaxCertificate",
  "Other",
];

// 201 of POST /AgencyDocument: a document uploaded for the approval
export interface UploadedAgencyDocument {
  id: string;
  name: string;
  type: AgencyDocumentType;
}

// /AgencyDocument (OData)
export interface AgencyDocument extends UploadedAgencyDocument {
  agencyId: string;
  url: string;
  // ISO 8601 instant
  createdAt: string;
}

// /Settings/agency-fee: what registering an agency costs, since from
export interface AgencyFee {
  amount: number;
  // ISO 4217
  currency: string;
  // ISO 8601 instant
  from: string;
}

export interface AgencyFeeForm {
  amount: number;
  currency: string;
}

// /Settings/agency-fee/history (OData)
export interface AgencyFeeChange extends AgencyFee {
  id: string;
  userId: string;
}

// 201 of POST /auth/register/agency and 200 of POST /auth/agency/resubmit:
// the agency waits for the approval of the app, without a session
export interface AgencyRegistration {
  agencyId: string;
  name: string;
  status: AgencyStatus;
  registrationFee: number;
  currency: string;
}

// POST /auth/agency/resubmit: the credentials of the admin of a rejected
// agency and its new documents
export interface AgencyResubmitForm {
  email: string;
  password: string;
  documentIds: string[];
}

// the data an agency user edits of its agency (PUT /Agency/me)
export interface AgencyContactForm {
  address: string;
  phone: string;
  contactEmail: string;
  website?: string;
  description?: string;
  faxNumber?: number;
  logoId?: string;
}

// what only the platform changes: name, legal name, tax id and country
export interface AgencyProfileForm extends AgencyContactForm {
  name: string;
  legalName: string;
  taxId: string;
  country: string;
}

// GET /Agency/me: the agency of the user
export interface AgencyProfile {
  id: string;
  name: string;
  legalName: string;
  taxId: string;
  country: string;
  address: string;
  phone: string;
  contactEmail: string;
  website: string | null;
  description: string | null;
  faxNumber: number | null;
  logoId: string | null;
  logoUrl: string | null;
  status: AgencyStatus;
  isActive: boolean;
  registrationFee: number;
  currency: string;
  createdAt: string;
}

// GET /Agency/{id}: the public page of an approved and active agency
export interface PublicAgency {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  address: string;
  country: string;
  phone: string;
  contactEmail: string;
  website: string | null;
}
