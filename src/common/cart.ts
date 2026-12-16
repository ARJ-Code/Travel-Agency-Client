import { CartItem } from "../types/cart";
import { Offer } from "../types/offers";
import { Package } from "../types/packages";
import { offerAvailability } from "./offers/functions";
import { getPackageAvailability, packageAgency, packageDates } from "./packages/functions";
import { packageImage } from "./format";

// what the cart keeps of an offer of the catalog
export const offerCartItem = (offer: Offer): CartItem => ({
  id: offer.id,
  isSingleOffer: true,
  name: offer.name,
  agencyId: offer.agencyId,
  price: offer.price,
  currency: offer.currency,
  image: offer.image?.url,
  startDate: offer.startDate,
  endDate: offer.endDate,
  saleUntil: offer.saleUntil,
  availability: offerAvailability(offer),
});

// and of a package (its price already has the discount)
export const packageCartItem = (value: Package): CartItem => ({
  id: value.id,
  isSingleOffer: false,
  name: value.name,
  agencyId: packageAgency(value),
  price: value.price,
  currency: value.currency,
  image: packageImage(value),
  ...packageDates(value),
  availability: getPackageAvailability(value),
});

// the currencies of the cart: the API pays only one per checkout
export const cartCurrencies = (items: CartItem[]) => [...new Set(items.map((x) => x.currency))];

// the dates of an item as the offers write them
export const itemDates = (item: CartItem) => ({
  startDate: item.startDate ?? null,
  endDate: item.endDate ?? null,
  saleUntil: item.saleUntil ?? null,
});
