import { CancellationTier } from "./payments";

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

// 200 of POST /Agency/me/resubmit: a rejected agency waits for the approval
// of the app again
export interface AgencyRegistration {
  agencyId: string;
  name: string;
  status: AgencyStatus;
  // null when no fee was set when it registered (it owes none)
  registrationFee: number | null;
  currency: string | null;
}

// POST /Agency/me/documents: documents uploaded with POST /AgencyDocument
// for the review of an agency not approved yet
export interface AgencyDocumentsForm {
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
  // empty only for an agency registered before the country was asked
  countryCode: string | undefined;
}

// GET /Agency/me: the agency of the user
export interface AgencyProfile {
  id: string;
  name: string;
  legalName: string;
  taxId: string;
  // null: registered before the country was asked
  countryCode: string | null;
  address: string;
  phone: string;
  contactEmail: string;
  website: string | null;
  description: string | null;
  faxNumber: number | null;
  logoId: string | null;
  logoUrl: string | null;
  status: AgencyStatus;
  rejectionReason: string | null;
  isActive: boolean;
  // null when no fee was set when it registered (it owes none)
  registrationFee: number | null;
  currency: string | null;
  // approved with its registration fee unpaid: it only reads until its admin
  // pays it
  feePending: boolean;
  feePaidAt: string | null;
  // its own cancellation policy, or null for the platform's
  cancellationPolicy: CancellationTier[] | null;
  createdAt: string;
}

// GET /Agency/{id}: the public page of an approved and active agency
export interface PublicAgency {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  address: string;
  countryCode: string | null;
  phone: string;
  contactEmail: string;
  website: string | null;
  // null: the platform's (GET /Settings/cancellation-policy)
  cancellationPolicy?: CancellationTier[] | null;
}
