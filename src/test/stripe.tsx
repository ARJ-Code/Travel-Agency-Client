import { ReactNode } from "react";
import { vi } from "vitest";

// Stripe.js mocked for the tests: the PaymentElement is a placeholder, and
// confirmPayment, handleNextAction (3D Secure of a saved method) and
// elements.submit answer what each test sets (no error by default); the
// options of the last <Elements> are in elementsOptions. Use it as
//   vi.mock("@stripe/stripe-js", async () => (await import("../test/stripe")).stripeJs);
//   vi.mock("@stripe/react-stripe-js", async () => (await import("../test/stripe")).reactStripe);
// and reset it with resetStripe() in beforeEach.
type StripeResult = { error?: { message: string } };

export const stripeMock = {
  confirmPayment: vi.fn<(params?: unknown) => Promise<StripeResult>>(async () => ({})),
  handleNextAction: vi.fn<(params?: unknown) => Promise<StripeResult>>(async () => ({})),
};

export const elementsMock = {
  submit: vi.fn(async (): Promise<StripeResult> => ({})),
};

export const elementsOptions = vi.fn<(options?: unknown) => void>();

export const resetStripe = () => {
  stripeMock.confirmPayment.mockReset().mockResolvedValue({});
  stripeMock.handleNextAction.mockReset().mockResolvedValue({});
  elementsMock.submit.mockReset().mockResolvedValue({});
  elementsOptions.mockReset();
};

export const stripeJs = {
  loadStripe: vi.fn(async () => stripeMock),
};

export const reactStripe = {
  Elements: ({ children, options }: { children: ReactNode; options?: unknown }) => {
    elementsOptions(options);
    return <>{children}</>;
  },
  PaymentElement: () => <div>Card details</div>,
  useStripe: () => stripeMock,
  useElements: () => elementsMock,
};
