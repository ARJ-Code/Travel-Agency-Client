import { Package } from "../../types/packages";

export const startDate = (v: Package) => {
  let start = Math.min(...v.excursionOffers.map((e) => e.startDate));
  start = Math.min(start, ...v.hotelOffers.map((e) => e.startDate));
  start = Math.min(start, ...v.flightOffers.map((e) => e.startDate));

  return start;
};
export const endDate = (v: Package) => {
  let end = Math.max(...v.excursionOffers.map((e) => e.endDate));
  end = Math.max(end, ...v.hotelOffers.map((e) => e.endDate));
  end = Math.max(end, ...v.flightOffers.map((e) => e.endDate));

  return end;
};

export const getPackagePrice = (x: Package) => {
  let sum: number = 0;
  x.hotelOffers.forEach((offer) => {
    sum += offer.price;
  });
  x.excursionOffers.forEach((offer) => {
    sum += offer.price;
  });

  x.flightOffers.forEach((offer) => {
    sum += offer.price;
  });

  return sum - (x.discount / 100) * sum;
};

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
