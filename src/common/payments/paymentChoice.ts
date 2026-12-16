import { SavedPaymentMethod } from "../../types/payments";

// the value of "add a new card" among the saved methods
export const NEW_CARD = "new";

// what the payment modal offers first: the default saved method, any saved
// one, or a new card when there is none
export const defaultChoice = (methods: SavedPaymentMethod[]) =>
  (methods.find((x) => x.isDefault) ?? methods[0])?.id ?? NEW_CARD;
