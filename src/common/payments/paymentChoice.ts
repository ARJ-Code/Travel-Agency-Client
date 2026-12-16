import { ApiResponse } from "../../types/api";
import { AgencyCharge, PaymentStart, SavedPaymentMethod } from "../../types/payments";

// the value of "add a new card" among the saved methods
export const NEW_CARD = "new";

// what the payment modal offers first: the default saved method, any saved
// one, or a new card when there is none
export const defaultChoice = (methods: SavedPaymentMethod[]) =>
  (methods.find((x) => x.isDefault) ?? methods[0])?.id ?? NEW_CARD;

// what the payment modal needs from a charge of an agency (the fee, a settlement)
export const chargeStart = (response: ApiResponse<AgencyCharge>): PaymentStart => ({
  ok: response.ok,
  message: response.message,
  clientSecret: response.value?.clientSecret,
  paid: response.value?.paid,
});
