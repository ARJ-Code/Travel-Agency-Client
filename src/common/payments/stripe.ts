import { loadStripe, Stripe } from "@stripe/stripe-js";
import { paymentConfig } from "../../api/payments";

// The publishable key of Stripe: the one the API gives (GET /payments/config),
// or VITE_STRIPE_PUBLISHABLE_KEY when the API has none or cannot be reached.
// null: online payments are not configured.
export const stripeKey = async (): Promise<string | null> => {
  const response = await paymentConfig();
  const fromApi = response.ok ? response.value?.publishableKey : undefined;
  return fromApi || import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || null;
};

// Stripe.js is loaded once per key (loadStripe adds its script to the page)
const loaded = new Map<string, Promise<Stripe | null>>();

export const stripeOf = (key: string) => {
  if (!loaded.has(key)) loaded.set(key, loadStripe(key));
  return loaded.get(key)!;
};
