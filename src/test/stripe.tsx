import { ReactNode } from "react";
import { vi } from "vitest";

// Stripe.js mocked for the tests: the PaymentElement is a placeholder and
// confirmPayment answers what each test sets (no error by default). Use it as
//   vi.mock("@stripe/stripe-js", async () => (await import("../test/stripe")).stripeJs);
//   vi.mock("@stripe/react-stripe-js", async () => (await import("../test/stripe")).reactStripe);
export const stripeMock = {
  confirmPayment: vi.fn(async (): Promise<{ error?: { message: string } }> => ({})),
};

export const stripeJs = {
  loadStripe: vi.fn(async () => stripeMock),
};

export const reactStripe = {
  Elements: ({ children }: { children: ReactNode }) => <>{children}</>,
  PaymentElement: () => <div>Card details</div>,
  useStripe: () => stripeMock,
  useElements: () => ({}),
};
