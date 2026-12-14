import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { Flight, TouristPlace } from "../types/services";
import { Package } from "../types/packages";

dayjs.extend(duration);

// how the entities are written in the UI

export const buildDuration = (flight: Flight) => {
  const duration = dayjs.duration(flight.duration);
  let r = `${duration.hours()} hours`;
  if (duration.minutes() > 0) r = `${r} and ${duration.minutes()} minutes`;
  return r;
};

export const flightLabel = (x: Flight) =>
  `Company ${x.company}, From ${x.origin.name} to ${x.destination.name}`;

// the address may already end with the city or the country: don't repeat them
export const placeAddress = (place: TouristPlace) => {
  const parts = [place.address, place.city?.name, place.city?.country]
    .filter((x): x is string => !!x)
    .flatMap((x) => x.split(",").map((y) => y.trim()))
    .filter((x) => x.length > 0);

  return parts
    .filter(
      (x, i) =>
        parts.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i
    )
    .join(", ");
};

// a package has no image of its own: the one of its first offer
export const packageImage = (p: Package) =>
  [...p.hotelOffers, ...p.excursionOffers, ...p.flightOffers][0]?.image?.url;
