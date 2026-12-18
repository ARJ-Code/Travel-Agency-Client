// Payments with Stripe: the platform collects every online payment (reserves,
// the registration fee of agencies and the settlements agencies owe), the
// client pays with Stripe.js (a clientSecret) and confirms it with the API.

// GET /payments/config (anonymous)
export interface PaymentConfig {
  publishableKey: string | null;
}

// what the client pays with Stripe.js
export interface PaymentIntent {
  clientSecret: string;
  amount: number;
  // ISO 4217
  currency: string;
}

// how a payment is made: a saved method (charged at once), or a new one in
// Stripe.js, saved for the next payments when savePaymentMethod
export interface PaymentOptions {
  paymentMethodId?: string;
  savePaymentMethod: boolean;
}

// what a flow answers when the payment modal starts a payment: paid (a saved
// method charged at once), or the clientSecret to confirm with Stripe.js
export interface PaymentStart {
  ok: boolean;
  message: string;
  clientSecret?: string | null;
  paid?: boolean;
}

// POST Agency/me/fee/payment and Agency/me/settlements/{id}/payment: paid when
// a saved method was charged at once; otherwise the clientSecret to confirm
// with Stripe.js (a new card, or the 3D Secure of a saved one)
export interface AgencyCharge {
  clientSecret: string | null;
  amount: number;
  currency: string;
  paid: boolean;
}

export type ReserveStatus = "PendingPayment" | "Confirmed" | "Cancelled" | "Expired";

export const reserveStatuses: ReserveStatus[] = [
  "PendingPayment",
  "Confirmed",
  "Cancelled",
  "Expired",
];

export type PaymentStatus =
  | "Pending"
  | "Completed"
  | "Failed"
  | "Cancelled"
  | "Refunded"
  | "PartiallyRefunded";

export type PaymentProvider = "Stripe" | "Counter";

// POST /ReserveTourist (201), its confirm and payment, and POST /ReserveTicket:
// an online reserve is PendingPayment (its places held until expiresAt) until
// it is paid; one paid with a saved method, or sold at the counter, is
// Confirmed at once
export interface ReserveResult {
  id: string;
  status: ReserveStatus;
  amount: number;
  currency: string;
  clientSecret: string | null;
  // ISO 8601 instant
  expiresAt: string | null;
  paymentStatus: PaymentStatus;
}

// GET /Tourist/me/payment-methods and /Agency/me/payment-methods: only their labels ("Visa ···· 4242")
export interface SavedPaymentMethod {
  id: string;
  type: string;
  label: string;
  isDefault: boolean;
  createdAt: string;
}

// a step of a cancellation policy: until daysBefore the start of the trip,
// refundPercent of the price goes back
export interface CancellationTier {
  daysBefore: number;
  refundPercent: number;
}

// GET /ReserveTourist/{id}/cancellation
export interface CancellationPreview {
  canCancel: boolean;
  // why it cannot be cancelled
  reason: string | null;
  refundPercent: number;
  refundAmount: number;
  currency: string;
  startsAt: string | null;
  policy: CancellationTier[];
}

// POST .../cancel by the agency: what to give back (everything by default)
export interface CancelReserveForm {
  amount?: number;
}

// POST .../cancel
export interface CancellationResult {
  id: string;
  status: ReserveStatus;
  refundAmount: number;
  currency: string;
  paymentStatus: PaymentStatus;
}

// POST /tickets/check
export interface TicketCheckForm {
  token: string;
  checkIn: boolean;
}

export interface TicketCheck {
  valid: boolean;
  // why it is not valid
  reason: string | null;
  reserveId: string;
  status: ReserveStatus;
  package: string;
  startsAt: string | null;
  people: string[];
  checkedInAt: string | null;
}
