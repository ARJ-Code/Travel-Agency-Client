import { Package } from "../../types/packages";

const offerDates = (v: Package, field: "startDate" | "endDate") =>
  [...v.hotelOffers, ...v.excursionOffers, ...v.flightOffers].map((o) => o[field]);

const byInstant = (a: string, b: string) => Date.parse(a) - Date.parse(b);

// when the first offer of the package starts
export const startDate = (v: Package) => offerDates(v, "startDate").sort(byInstant)[0];

// when the last offer of the package ends
export const endDate = (v: Package) => offerDates(v, "endDate").sort(byInstant).at(-1)!;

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
