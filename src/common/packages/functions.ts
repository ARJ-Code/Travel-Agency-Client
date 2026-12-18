import { OfferDates } from "../offers/functions";
import { Package } from "../../types/packages";

const offerDates = (v: Package, field: keyof OfferDates) =>
  [...v.hotelOffers, ...v.excursionOffers, ...v.flightOffers]
    .map((o) => o[field])
    .filter((x): x is string => !!x)
    .sort((a, b) => Date.parse(a) - Date.parse(b));

// the dates of a package: from the start of its first offer with dates to the
// end of its last one; without offers with dates, the tourist chooses the date
// of the trip, until the first end of sale of its offers
export const packageDates = (v: Package): OfferDates => ({
  startDate: offerDates(v, "startDate")[0] ?? null,
  endDate: offerDates(v, "endDate").at(-1) ?? null,
  saleUntil: offerDates(v, "saleUntil")[0] ?? null,
});

// $filter of the packages whose offers all still have places
export const availablePackageFilter = ["hotelOffers", "excursionOffers", "flightOffers"]
  .map((offers) => `${offers}/all(o: o/availability sub o/reserved gt 0)`)
  .join(" and ");

export const getPackageAvailability = (x: Package) => {
  const minHotel =
    x.hotelOffers.length === 0
      ? Number.MAX_SAFE_INTEGER
      : Math.min(
          ...x.hotelOffers.map(
            (e) => e.availability - e.reserved
          )
        );

  const minFlight =
    x.flightOffers.length === 0
      ? Number.MAX_SAFE_INTEGER
      : Math.min(
          ...x.flightOffers.map(
            (e) => e.availability - e.reserved
          )
        );

  const minExcursion =
    x.excursionOffers.length === 0
      ? Number.MAX_SAFE_INTEGER
      : Math.min(
          ...x.excursionOffers.map(
            (e) => e.availability - e.reserved
          )
        );

  return Math.min(minHotel, minFlight, minExcursion);
};

// the agency of a package: the one of its offers (all are of the same agency)
export const packageAgency = (x: Package): string | undefined =>
  [...x.hotelOffers, ...x.excursionOffers, ...x.flightOffers][0]?.agencyId;
