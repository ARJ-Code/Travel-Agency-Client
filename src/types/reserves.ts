import { Tourist, UserAgency, UserIdentity, UserIdentityForm } from "./auth";
import { Offer } from "./offers";
import { Package } from "./packages";

export interface Reserve {
  id: string;
  packageId: string;
  paymentId: string;
  package: Package;
  userIdentities: UserIdentity[];
  quantity: number;
  offers: Offer[];
}

export interface Payment {
  price: number;
  currency: string;
  userIdentityId: string;
  userIdentity: UserIdentity;
}

export interface PaymentOnline extends Payment {
  creditCard: string;
}

export type PaymentTicket = Payment;

export interface ReserveOnline extends Reserve {
  creditCard: string;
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
}

export interface ReserveOnlineForm extends ReserveFormType {
  creditCard: string;
}

export type ReserveTicketForm = ReserveFormType;
