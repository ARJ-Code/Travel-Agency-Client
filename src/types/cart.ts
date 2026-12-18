import { PaymentStatus, ReserveStatus } from "./payments";
import { UserIdentityForm } from "./auth";

// An offer or a package in the cart of a tourist (kept in the browser): what
// the cart and the checkout show without asking the API again. The API checks
// the price, places and dates when the cart is paid.
export interface CartItem {
  // the id of the offer (isSingleOffer) or of the package
  id: string;
  isSingleOffer: boolean;
  name: string;
  agencyId?: string;
  // per person
  price: number;
  currency: string;
  image?: string;
  // ISO 8601; without startDate the tourist chooses the date of the trip,
  // until saleUntil
  startDate?: string | null;
  endDate?: string | null;
  saleUntil?: string | null;
  // the free places when it was added
  availability: number;
}

// a person of a checkout: a saved traveler or a new one
export type CheckoutPerson = { travelerId: string } | { identity: UserIdentityForm };

export interface CheckoutItemForm {
  id: string;
  isSingleOffer: boolean;
  // ISO 8601, only for an item without dates
  travelDate?: string;
  // positions in CheckoutForm.people
  people: number[];
}

// POST /Checkout: the whole cart reserved at once and paid with one payment
export interface CheckoutForm {
  items: CheckoutItemForm[];
  // the people of the trip, once
  people: CheckoutPerson[];
  // who pays (the tourist without it)
  userIdentity?: UserIdentityForm;
  // a saved payment method, charged at once
  paymentMethodId?: string;
  savePaymentMethod: boolean;
}

// POST /Checkout (201): the reserves of the cart, PendingPayment until the
// payment is confirmed with any of them (or Confirmed if a saved method paid)
export interface CheckoutResult {
  reserveIds: string[];
  status: ReserveStatus;
  amount: number;
  currency: string;
  clientSecret: string | null;
  // ISO 8601 instant
  expiresAt: string | null;
  paymentStatus: PaymentStatus;
}
