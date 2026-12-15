import { UserIdentity, UserIdentityForm } from "./auth";

// GET /Tourist/me; PUT also brings a new token, which replaces the session
export interface TouristProfile {
  id: string;
  name: string;
  email: string;
  userIdentity: UserIdentity;
  token: string | null;
}

// PUT /Tourist/me: a new email needs the current password
export interface TouristProfileForm {
  name: string;
  email: string;
  userIdentity: UserIdentityForm;
  currentPassword?: string;
}

// a person the tourist saved to reserve for them again (/Traveler)
export interface Traveler extends UserIdentityForm {
  id: string;
  createdAt: string;
}
