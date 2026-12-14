import { Offer } from "../types/offers";
import { Package } from "../types/packages";

// the fields a test cares about; the rest are not read
export const offer = (fields: Partial<Offer>): Offer =>
  ({
    id: "offer",
    name: "Offer",
    availability: 10,
    reserved: 0,
    price: 100,
    currency: "USD",
    startDate: 0,
    endDate: 0,
    ...fields,
  }) as Offer;

export const pack = (fields: Partial<Package>): Package =>
  ({
    id: "package",
    name: "Package",
    discount: 0,
    price: 0,
    currency: "USD",
    hotelOffers: [],
    excursionOffers: [],
    flightOffers: [],
    ...fields,
  }) as Package;
