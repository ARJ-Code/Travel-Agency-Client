import { Image } from "./api";

export interface City {
  // in the lists of the panel (the public ones only bring the active ones)
  isActive?: boolean;
  name: string;
  id: string;
  // ISO 3166-1 alpha-2 (CU): its name with countryName
  countryCode: string;
  imageId: string;
  image: Image;
}

export interface CityFormType {
  name: string;
  // ISO 3166-1 alpha-2 (CU): its name with countryName
  countryCode: string;
  imageId: string;
}

export interface TouristPlace {
  // in the lists of the panel (the public ones only bring the active ones)
  isActive?: boolean;
  id: string;
  name: string;
  description: string;
  address: string;
  cityId: string;
  city: City;
  image: Image;
}

export interface TouristPlaceFormType {
  name: string;
  description: string;
  address: string;
  cityId: string;
  imageId: string;
}

export interface TouristActivity {
  // in the lists of the panel (the public ones only bring the active ones)
  isActive?: boolean;
  id: string;
  name: string;
  description: string;
  image: Image;
}

export interface TouristActivityFormType {
  name: string;
  description: string;
  imageId: string;
}

export interface Excursion {
  // in the lists of the panel (the public ones only bring the active ones)
  isActive?: boolean;
  id: string;
  name: string;
  places: TouristPlace[];
  activities: TouristActivity[];
  image: Image;
  hotels: Hotel[];
}

export interface ExcursionFormType {
  name: string;
  places: string[];
  activities: string[];
  imageId: string;
  hotels: string[];
}

export enum HotelCategory {
  OneStar = 0,
  TwoStars = 1,
  ThreeStars = 2,
  FourStars = 3,
  FiveStars = 4,
}
export interface Hotel {
  // in the lists of the panel (the public ones only bring the active ones)
  isActive?: boolean;
  id: string;
  name: string;
  category: number;
  touristPlaceId: string;
  touristPlace: TouristPlace;
  image: Image;
}

export interface HotelFormType {
  name: string;
  category: number;
  touristPlaceId: string;
  imageId: string;
}

export interface Flight {
  // in the lists of the panel (the public ones only bring the active ones)
  isActive?: boolean;
  id: string;
  company: string;
  origin: City;
  destination: City;
  duration: number;
  originId: string;
  destinationId: string;
}

export interface FlightFormType {
  company: string;
  originId: string;
  destinationId: string;
  duration: number;
}

export interface Facility {
  // in the lists of the panel (the public ones only bring the active ones)
  isActive?: boolean;
  id: string;
  name: string;
  type: FacilityType;
}

export interface FacilityFormType {
  name: string;
  type: FacilityType;
}

export enum FacilityType {
  Hotel = 0,
  Excursion = 1,
  Flight = 2,
}
