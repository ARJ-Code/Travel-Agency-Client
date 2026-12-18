import { Roles, UserIdentityForm } from "./auth";
import { AgencyStatus } from "./agency";

// a user of any kind, as the users of the app list them (/AdminUser)
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Roles;
  isActive: boolean;
  // ISO 8601 instant of the registration
  createdAt: string;
  // the agency of an agency user, null for the others
  agencyId: string | null;
  agencyName: string | null;
  // the identity of a tourist, null for the others
  identityName: string | null;
  identityDocument: string | null;
  identityNationalityCode: string | null;
}

// PUT /AdminUser/{id}: the role only for the managers and employees of an
// agency, the identity only for tourists (left out, they do not change)
export interface AdminUserForm {
  name: string;
  email: string;
  role?: Roles;
  userIdentity?: UserIdentityForm;
}

// an agency, as the users of the app list them (/AdminAgency)
export interface AdminAgency {
  id: string;
  name: string;
  legalName: string;
  taxId: string;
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
  // who approved or rejected it, and when
  reviewedById: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  // what it pays to register, fixed when it registered (null: none was set)
  registrationFee: number | null;
  currency: string | null;
  documentCount: number;
  isActive: boolean;
  createdAt: string;
  userCount: number;
  offerCount: number;
  // where the platform pays it: none, set but not verified, or verified
  payoutAccount: PayoutAccountStatus;
  // when it asked to be settled, until the app settles it
  settlementRequestedAt: string | null;
}

export type PayoutAccountStatus = "None" | "Unverified" | "Verified";
export const payoutAccountStatuses: PayoutAccountStatus[] = ["None", "Unverified", "Verified"];

// an administrative action of the audit log (/AdminAudit)
export interface AuditEntry {
  id: string;
  createdAt: string;
  userId: string;
  userRole: Roles;
  // HotelOfferDeactivated, UserActivated, AgencyDeactivated...
  action: string;
  // Hotel, HotelOffer, Package, User, Agency...
  targetType: string;
  targetId: string;
  agencyId: string | null;
  // JSON with what changed: { "before": {...}, "after": {...} }
  data: string | null;
}
