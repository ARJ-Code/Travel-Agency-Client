import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ReservesTourist from "./ReserveTourist";
import { fakeApi } from "../../test/api";
import { stripeMock } from "../../test/stripe";

vi.mock("@stripe/stripe-js", async () => (await import("../../test/stripe")).stripeJs);
vi.mock("@stripe/react-stripe-js", async () => (await import("../../test/stripe")).reactStripe);

const reserve = (id: string, name: string, status: string, paymentStatus: string) => ({
  id,
  quantity: 1,
  status,
  expiresAt: status === "PendingPayment" ? "2099-01-01T00:00:00Z" : null,
  travelDate: null,
  package: { name, isSingleOffer: true, hotelOffers: [], flightOffers: [], excursionOffers: [] },
  userIdentities: [],
  payment: { price: 300, currency: "USD", status: paymentStatus, refundedAmount: 0, provider: "Stripe" },
});

const reserves = [
  reserve("r1", "Beach hotel", "PendingPayment", "Pending"),
  reserve("r2", "City tour", "Confirmed", "Completed"),
];

describe("the reserves of a tourist", () => {
  beforeEach(() => stripeMock.confirmPayment.mockReset().mockResolvedValue({}));
  afterEach(() => vi.unstubAllGlobals());

  it("resumes the payment of a reserve pending payment", async () => {
    const api = fakeApi({
      reserveTourist: { body: reserves, total: 2 },
      "payments/config": { body: { publishableKey: "pk_test_1" } },
      "reserveTourist/r1/payment": {
        body: {
          id: "r1",
          status: "PendingPayment",
          amount: 300,
          currency: "USD",
          clientSecret: "pi_secret",
          expiresAt: "2099-01-01T00:00:00Z",
          paymentStatus: "Pending",
        },
      },
      "POST reserveTourist/r1/confirm": { body: { id: "r1", status: "Confirmed" } },
    });
    vi.stubGlobal("fetch", api);
    render(<ReservesTourist />);

    expect(await screen.findByText("Pending payment")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    // only a confirmed reserve has a ticket and can be cancelled
    expect(screen.queryByRole("button", { name: "Pay the reserve of City tour" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel the reserve of Beach hotel" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pay the reserve of Beach hotel" }));
    fireEvent.click(await screen.findByRole("button", { name: /Pay \$300\.00/ }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/reserveTourist\/r1\/confirm$/),
        expect.objectContaining({ method: "POST" })
      )
    );
  });

  it("previews the refund of the policy before cancelling", async () => {
    const api = fakeApi({
      reserveTourist: { body: reserves, total: 2 },
      "reserveTourist/r2/cancellation": {
        body: {
          canCancel: true,
          reason: null,
          refundPercent: 50,
          refundAmount: 150,
          currency: "USD",
          startsAt: "2027-01-10T10:00:00Z",
          policy: [
            { daysBefore: 7, refundPercent: 100 },
            { daysBefore: 2, refundPercent: 50 },
          ],
        },
      },
      "POST reserveTourist/r2/cancel": {
        body: { id: "r2", status: "Cancelled", refundAmount: 150, currency: "USD", paymentStatus: "PartiallyRefunded" },
      },
    });
    vi.stubGlobal("fetch", api);
    render(<ReservesTourist />);

    fireEvent.click(await screen.findByRole("button", { name: "Cancel the reserve of City tour" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText("Cancelling now gives back $150.00 (50%)")).toBeInTheDocument();
    expect(within(dialog).getByText("Until 2 days before the trip: 50% back")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel the reserve" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/reserveTourist\/r2\/cancel$/),
        expect.objectContaining({ method: "POST", body: "{}" })
      )
    );
  });

  it("does not cancel what the policy no longer allows", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        reserveTourist: { body: reserves, total: 2 },
        "reserveTourist/r2/cancellation": {
          body: {
            canCancel: false,
            reason: "The trip already started",
            refundPercent: 0,
            refundAmount: 0,
            currency: "USD",
            startsAt: null,
            policy: [],
          },
        },
      })
    );
    render(<ReservesTourist />);

    fireEvent.click(await screen.findByRole("button", { name: "Cancel the reserve of City tour" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText("The trip already started")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Cancel the reserve" })).toBeDisabled();
  });
});
