import { Tourist, UserAgency, UserIdentity, UserIdentityForm } from "./auth";
import { Offer } from "./offers";
import { Package } from "./packages";
import { PaymentProvider, PaymentStatus, ReserveStatus } from "./payments";

export interface Reserve {
  id: string;
  packageId: string;
  paymentId: string;
  package: Package;
  userIdentities: UserIdentity[];
  quantity: number;
  // the date of the trip chosen for a package without dates (ISO), or null
  travelDate: string | null;
  offers: Offer[];
  status: ReserveStatus;
  // ISO 8601 instants: until when a reserve pending payment holds its places,
  // and the start of its trip
  expiresAt: string | null;
  startsAt: string | null;
  // what was given back when it was cancelled
  refundAmount: number | null;
  createdAt: string;
}

export interface Payment {
  price: number;
  currency: string;
  status: PaymentStatus;
  refundedAmount: number;
  provider: PaymentProvider;
  userIdentityId: string;
  userIdentity: UserIdentity;
}

// paid with Stripe: the API never sees nor keeps the card
export type PaymentOnline = Payment;

export type PaymentTicket = Payment;

export interface ReserveOnline extends Reserve {
  payment: PaymentOnline;
  user: Tourist;
}

export interface ReserveTicket extends Reserve {
  payment: PaymentTicket;
  user: UserAgency;
}

export interface ReserveFormType {
  id: string;
  isSingleOffer: boolean;
  userIdentities: UserIdentityForm[];
  userIdentity: UserIdentityForm;
  travelDate?: string;
}

export interface ReserveOnlineForm extends ReserveFormType {
  // saved travelers (/Traveler) that also travel
  travelerIds: string[];
  // a saved payment method (our id), charged at once; without it the tourist
  // pays with Stripe.js
  paymentMethodId?: string;
  // save the method of this payment for the next reserves
  savePaymentMethod: boolean;
}

export type ReserveTicketForm = ReserveFormType;
