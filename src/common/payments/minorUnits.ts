// the currencies without decimals for Stripe (the amount is in units, not
// cents), the same list as the API (TravelAgency.Core/Money.cs)
const ZERO_DECIMAL = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "JPY",
  "KMF",
  "KRW",
  "MGA",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
]);

// an amount in the smallest unit of its currency (cents), as Stripe's
// Elements expects it: 12.5 USD is 1250, 1200 JPY is 1200
export const toMinorUnits = (amount: number, currency: string) =>
  Math.round(amount * (ZERO_DECIMAL.has(currency.toUpperCase()) ? 1 : 100));
