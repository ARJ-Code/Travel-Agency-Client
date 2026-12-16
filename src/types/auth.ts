import { AgencyStatus } from "./agency";

export interface User {
  id: string;
  token: string;
  name: string;
  role: Roles;
}

export interface UserIdentity {
  id: string;
  name: string;
  identityDocument: string;
  // the country that issued the document (ISO 3166-1 alpha-2, CU)
  nationalityCode: string;
}

export interface UserIdentityForm {
  name: string;
  identityDocument: string;
  // the country that issued the document (ISO 3166-1 alpha-2, CU)
  nationalityCode: string;
}

export interface UserTouristContext extends User {
  userIdentity: UserIdentity;
}

export interface UserAgencyContext extends User {
  agencyId: string;
  agencyName: string;
  faxNumber: number | null;
  // until it is approved its users only read (and edit the profile and the
  // documents of the agency); the API answers 403 to the rest
  agencyStatus: AgencyStatus;
  rejectionReason: string | null;
  // approved with its registration fee unpaid: it only reads until its admin
  // pays it (POST /Agency/me/fee/payment)
  feePending?: boolean;
  registrationFee?: number | null;
  currency?: string | null;
  // a settlement it owes not paid in time (from GET /Agency/me/balance, not
  // the login): it only reads until it pays it
  settlementOverdue?: boolean;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface TouristRegisterForm {
  email: string;
  name: string;
  userIdentity: UserIdentityForm;
  password: string;
  confirm: string;
}

// RegisterAgencyRequest of the API: the admin (email, password, name) and
// the profile of the agency, its logo and the documents for the approval
export interface AgencyRegisterForm {
  email: string;
  password: string;
  name: string;
  nameAgency: string;
  legalName: string;
  taxId: string;
  countryCode: string;
  address: string;
  phone: string;
  contactEmail: string;
  website?: string;
  description?: string;
  faxNumber?: number;
  logoId?: string;
  documentIds?: string[];
}

export enum Roles {
  User = "User",
  Tourist = "Tourist",
  AdminAgency = "AdminAgency",
  ManagerAgency = "ManagerAgency",
  EmployeeAgency = "EmployeeAgency",
  AdminApp = "AdminApp",
  EmployeeApp = "EmployeeApp",
}

// a manager or employee of the agency, as its admin lists them
export interface UserAgency {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

// PUT /UserAgency/{id}: a new email or role ends the sessions of the user
export interface UserAgencyEditForm {
  name: string;
  email: string;
  role: string;
}

export interface UserAgencyFormType {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface UserSystem {
  id: string;
  name: string;
  email: string;
  password: string;
  role: string;
}

// RegisterUserAppRequest: the users of the system are all employees
export interface UserSystemFormType {
  name: string;
  email: string;
  password: string;
}

export interface Tourist {
  name: string;
  email: string;
}
