import { QueryOptions } from "odata-query";
import {
  apiDownload,
  apiOdataWithToken,
  apiSingleOdataWithToken,
  apiWithToken,
} from "./fetch";
import {
  ReserveFormType,
  ReserveOnline,
  ReserveOnlineForm,
  ReserveTicket,
} from "../types/reserves";
import {
  CancellationPreview,
  CancellationResult,
  CancelReserveForm,
  ReserveResult,
  TicketCheck,
  TicketCheckForm,
} from "../types/payments";
import { HttpMethods } from "../types/api";
import { CheckoutForm, CheckoutResult } from "../types/cart";

// what both kinds of reserves share: their receipt and ticket (PDF, confirmed
// or cancelled reserves), and the cancellation with a refund
const documents = (controller: string) => ({
  receipt: (id: string) => apiDownload(`${controller}/${id}/receipt`, `receipt-${id}.pdf`),
  ticket: (id: string) => apiDownload(`${controller}/${id}/ticket`, `ticket-${id}.pdf`),
  // the tourist gets what the policy says; the agency gives back amount (all
  // without it)
  cancel: (id: string, form: CancelReserveForm = {}) =>
    apiWithToken<CancelReserveForm, CancellationResult>(
      `${controller}/${id}/cancel`,
      form,
      HttpMethods.POST
    ),
});

// the tickets sold at the counter: Confirmed at once
export const reserveTicket = () => {
  const controller = "reserveTicket";
  const get = (odataQuery: Partial<QueryOptions<ReserveTicket>>) =>
    apiOdataWithToken<ReserveTicket>(controller, odataQuery);
  const getById = (
    odataQuery: Partial<QueryOptions<ReserveTicket>>,
    id: number
  ) =>
    apiSingleOdataWithToken<ReserveTicket>(`${controller}/${id}`, odataQuery);

  const create = (form: ReserveFormType) =>
    apiWithToken<ReserveFormType, ReserveResult>(controller, form, HttpMethods.POST);

  return { get, getById, create, ...documents(controller) };
};

// the reserves of tourists, paid with Stripe: created PendingPayment (unless a
// saved method pays them at once), paid with Stripe.js and confirmed
export const reserveOnline = () => {
  const controller = "reserveTourist";
  const get = (odataQuery: Partial<QueryOptions<ReserveOnline>>) =>
    apiOdataWithToken<ReserveOnline>(controller, odataQuery);
  const getById = (
    odataQuery: Partial<QueryOptions<ReserveOnline>>,
    id: number
  ) =>
    apiSingleOdataWithToken<ReserveOnline>(`${controller}/${id}`, odataQuery);

  const create = (form: ReserveOnlineForm) =>
    apiWithToken<ReserveOnlineForm, ReserveResult>(controller, form, HttpMethods.POST);
  // after paying with Stripe.js (400 with the reason if it is not paid)
  const confirm = (id: string) =>
    apiWithToken<unknown, ReserveResult>(`${controller}/${id}/confirm`, {}, HttpMethods.POST);
  // the clientSecret of a reserve still pending payment, to resume it (409 if
  // it is not pending)
  const payment = (id: string) =>
    apiWithToken<unknown, ReserveResult>(`${controller}/${id}/payment`, {});
  // what cancelling now gives back
  const cancellation = (id: string) =>
    apiWithToken<unknown, CancellationPreview>(`${controller}/${id}/cancellation`, {});

  return { get, getById, create, confirm, payment, cancellation, ...documents(controller) };
};

// the cart of a tourist reserved at once and paid with one payment: confirm it
// (POST /ReserveTourist/{id}/confirm) with any of its reserves
export const checkout = (form: CheckoutForm) =>
  apiWithToken<CheckoutForm, CheckoutResult>("checkout", form, HttpMethods.POST);

// the users of an agency check the QR of a ticket of one of its reserves and,
// with checkIn, mark it used (400 a forged token, 404 another agency's)
export const tickets = () => ({
  check: (form: TicketCheckForm) =>
    apiWithToken<TicketCheckForm, TicketCheck>("tickets/check", form, HttpMethods.POST),
});
