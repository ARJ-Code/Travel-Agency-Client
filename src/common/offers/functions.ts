import dayjs from "dayjs";
import { Filter } from "../../types/odata";
import { Offer, OfferType } from "../../types/offers";
import i18n from "../../i18n";

// the dates of an offer or a package: fixed, or none and sold until saleUntil
// (always without it)
export type OfferDates = Pick<Offer, "startDate" | "endDate" | "saleUntil">;

// the start and the end as written in the UI: the dates, or how long it is sold
export const offerDateLabels = (o: OfferDates, format: string) =>
  o.startDate
    ? { start: dayjs(o.startDate).format(format), end: dayjs(o.endDate).format(format) }
    : {
        start: i18n.t("offers.anyDay"),
        end: o.saleUntil
          ? i18n.t("offers.onSaleUntil", { date: dayjs(o.saleUntil).format(format) })
          : i18n.t("offers.alwaysOnSale"),
      };

// $filter of the offers still on sale: the ones that have not started, and the
// ones without dates whose sale has not ended (taken now, in every search)
export const onSaleFilter = (): Filter => {
  const now = new Date();
  return {
    or: [
      { startDate: { ge: now } },
      { and: [{ startDate: { eq: null } }, { or: [{ saleUntil: { eq: null } }, { saleUntil: { ge: now } }] }] },
    ],
  };
};

export const offerTypeLabel = (type: OfferType) => {
  switch (type) {
    case OfferType.Flight:
      return i18n.t("offers.flightOffer");
    case OfferType.Hotel:
      return i18n.t("offers.hotelOffer");
    case OfferType.Excursion:
      return i18n.t("offers.excursionOffer");
  }
};

export const offerAvailability = (offer: Offer) =>
  offer.availability - offer.reserved;

// $filter of the offers that still have places
export const availableOfferFilter = "availability sub reserved gt 0";
