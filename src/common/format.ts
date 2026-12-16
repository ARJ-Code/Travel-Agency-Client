import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { Flight, TouristPlace } from "../types/services";
import { Package } from "../types/packages";
import i18n, { currentLanguage } from "../i18n";
import { countryName } from "./countries";

dayjs.extend(duration);

// how the entities are written in the UI

const currencyFormat = (currency: string) =>
  new Intl.NumberFormat(currentLanguage(), { style: "currency", currency });

// amounts come from the API with their currency (ISO 4217): format them, and
// take totals from the API instead of adding prices up here
export const formatMoney = (amount: number, currency: string) =>
  currencyFormat(currency).format(amount);

// an amount the API may not have (null), as "—"
export const formatOptionalMoney = (amount: number | null, currency: string | null) =>
  amount != null && currency ? formatMoney(amount, currency) : "—";

// the symbol of the currency and the amount without it, written apart
export const moneyParts = (amount: number, currency: string) => {
  const parts = currencyFormat(currency).formatToParts(amount);
  return {
    symbol: parts.filter((p) => p.type === "currency").map((p) => p.value).join(""),
    amount: parts
      .filter((p) => p.type !== "currency" && p.type !== "literal")
      .map((p) => p.value)
      .join(""),
  };
};

// the totals of amounts by currency, added up in cents: "$1,200.50 + €80.00"
export const formatTotals = (amounts: { price: number; currency: string }[]) => {
  const cents = new Map<string, number>();
  for (const { price, currency } of amounts)
    cents.set(currency, (cents.get(currency) ?? 0) + Math.round(price * 100));

  if (cents.size === 0) return formatMoney(0, "USD");
  return [...cents].map(([currency, total]) => formatMoney(total / 100, currency)).join(" + ");
};

export const buildDuration = (flight: Flight) => {
  const duration = dayjs.duration(flight.duration);
  const hours = i18n.t("format.hours", { count: duration.hours() });
  if (duration.minutes() === 0) return hours;
  return i18n.t("format.hoursAndMinutes", { hours, count: duration.minutes() });
};

export const flightLabel = (x: Flight) =>
  i18n.t("format.flight", {
    company: x.company,
    origin: x.origin.name,
    destination: x.destination.name,
  });

// the address may already end with the city or the country: don't repeat them
export const placeAddress = (place: TouristPlace) => {
  const parts = [place.address, place.city?.name, countryName(place.city?.countryCode)]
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
