import { Roles, UserIdentityForm } from "./auth";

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
  identityNationality: string | null;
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
  faxNumber: number;
  address: string;
  isActive: boolean;
  createdAt: string;
  userCount: number;
  offerCount: number;
}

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
