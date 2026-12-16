import dayjs from "dayjs";
import { cartKey } from "../../context/CartContext";
import { CartItem, CheckoutForm, CheckoutPerson } from "../../types/cart";

// the API takes up to 50 people in a checkout
export const MAX_CHECKOUT_PEOPLE = 50;

// a person of the trip in the checkout: the tourist, a saved traveler or a new
// one, with a key that does not change while the others are added or removed
export interface TripPerson {
  key: string;
  label: string;
  person: CheckoutPerson;
}

// who travels in an item: everyone but the ones unchecked in it
export const travelersOf = (people: TripPerson[], excluded: string[] = []) =>
  people.filter((p) => !excluded.includes(p.key));

// the same identity twice (the tourist typed again, a new person repeated)
export const hasRepeated = (people: TripPerson[]) => {
  const seen = new Set<string>();
  for (const { person } of people) {
    const key =
      "travelerId" in person
        ? `traveler:${person.travelerId}`
        : `${person.identity.name.trim()}|${person.identity.identityDocument.trim()}|${person.identity.nationality.trim()}`;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
};

// The body of POST /Checkout: the people that travel in some item, once, and
// each item with the positions of its people among them. sent are those
// people in the order of the body, to place the errors of the API.
export const buildCheckout = (
  items: CartItem[],
  people: TripPerson[],
  excluded: Record<string, string[]>,
  travelDates: Record<string, dayjs.Dayjs | undefined>,
  payment: Pick<CheckoutForm, "paymentMethodId" | "savePaymentMethod">
): { form: CheckoutForm; sent: TripPerson[] } => {
  const used = new Set(items.flatMap((item) => travelersOf(people, excluded[cartKey(item)]).map((p) => p.key)));
  const sent = people.filter((p) => used.has(p.key));
  const position = new Map(sent.map((p, i) => [p.key, i]));

  return {
    sent,
    form: {
      items: items.map((item) => {
        const travelDate = item.startDate ? undefined : travelDates[cartKey(item)]?.toISOString();
        return {
          id: item.id,
          isSingleOffer: item.isSingleOffer,
          ...(travelDate ? { travelDate } : {}),
          people: travelersOf(people, excluded[cartKey(item)]).map((p) => position.get(p.key)!),
        };
      }),
      people: sent.map((p) => p.person),
      ...(payment.paymentMethodId ? { paymentMethodId: payment.paymentMethodId } : {}),
      savePaymentMethod: payment.savePaymentMethod,
    },
  };
};
