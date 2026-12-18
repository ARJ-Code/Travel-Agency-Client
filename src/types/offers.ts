import { Image } from "./api";
import { Excursion, Facility, Flight, Hotel } from "./services";

export interface Reaction {
  id: string;
  reactionState: ReactionState;
  touristId: string;
  offerId: string;
}

export enum OfferType {
  Hotel = 0,
  Excursion = 1,
  Flight = 2,
}
export enum OffertTypeColor {
  green = 0,
  cyan = 1,
  yellow = 2,
}

export enum ReactionState {
  Like = 0,
  Dislike = 1,
}

// the API takes the tourist from the token
export interface ReactionForm {
  reactionState: ReactionState;
  offerId: string;
}

export interface Offer {
  id: string;
  name: string;
  availability: number;
  agencyId: string;
  description: string;
  price: number;
  // ISO 4217 code of the price
  currency: string;
  // ISO 8601 instants (UTC); none for an offer without fixed dates, sold
  // until saleUntil (always without it)
  startDate: string | null;
  endDate: string | null;
  saleUntil: string | null;
  image: Image;
  reactions: Reaction[];
  imageId: string;
  type: OfferType;
  facilities: Facility[];
  // places already reserved: the available ones are availability - reserved
  reserved: number;
  // in the lists of the panel (the public ones only bring what can be sold)
  isActive?: boolean;
}

export interface FlightOfferType extends Offer {
  flight: Flight;
  flightId: string;
}

export interface FlightOfferFormType {
  name: string;
  flightId: string;
  availability: number;
  description: string;
  price: number;
  startDate: string | null;
  endDate: string | null;
  saleUntil: string | null;
  facilities: string[];
  imageId: string;
}

export interface HotelOfferType extends Offer {
  hotel: Hotel;
  availability: number;
}

export interface HotelOfferFormType {
  name: string;
  description: string;
  availability: number;
  startDate: string | null;
  endDate: string | null;
  saleUntil: string | null;
  imageId: string;
  hotelId: string;
  price: number;
  facilities: string[];
}

export interface ExcursionOfferFormType {
  name: string;
  excursionId: string;
  availability: number;
  description: string;
  price: number;
  startDate: string | null;
  endDate: string | null;
  saleUntil: string | null;
  facilities: string[];
  imageId: string;
}

export interface ExcursionOfferType extends Offer {
  excursion: Excursion;
  excursionId: string;
  image: Image;
}

export interface RepublishRequest {
  startDate: string;
  endDate?: string;
  availability?: number;
  price?: number;
}
