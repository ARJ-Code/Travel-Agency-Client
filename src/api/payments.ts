import { apiNoToken, apiWithToken } from "./fetch";
import { CancellationTier, PaymentConfig } from "../types/payments";
import { CommissionRates } from "../types/settlements";
import { HttpMethods } from "../types/api";

// the publishable key of Stripe (anonymous)
export const paymentConfig = () => apiNoToken<unknown, PaymentConfig>("payments/config", {});

// the settings of the platform about money: the default cancellation policy
// (of the agencies without their own) and the commissions on sales, which only
// the admin of the app changes
export const paymentSettings = () => ({
  cancellationPolicy: () =>
    apiNoToken<unknown, CancellationTier[]>("Settings/cancellation-policy", {}),
  commissionRates: () => apiNoToken<unknown, CommissionRates>("Settings/commission-rates", {}),
  setCommissionRates: (form: CommissionRates) =>
    apiWithToken<CommissionRates, CommissionRates>(
      "Settings/commission-rates",
      form,
      HttpMethods.PUT
    ),
});
