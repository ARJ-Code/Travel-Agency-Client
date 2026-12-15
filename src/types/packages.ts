import { ExcursionOfferType, FlightOfferType, HotelOfferType } from "./offers";

export interface Package {
  id: string;
  name: string;
  discount: number;
  // the price of the offers with the discount, calculated by the API
  price: number;
  currency: string;
  description: string;
  isSingleOffer: boolean;
  // in the lists of the panel (the public ones only bring what can be sold)
  isActive?: boolean;
  hotelOffers: HotelOfferType[];
  excursionOffers: ExcursionOfferType[];
  flightOffers: FlightOfferType[];
}

export interface PackageFormType {
  name: string;
  discount: number;
  description: string;
  hotelOffers: string[] | undefined;
  excursionOffers: string[] | undefined;
  flightOffers: string[] | undefined;
}
