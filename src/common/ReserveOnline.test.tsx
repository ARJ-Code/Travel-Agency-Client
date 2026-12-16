import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ReserveOnline from "./ReserveOnline";
import { fakeApi } from "../test/api";
import { stripeMock } from "../test/stripe";
import { UserContext } from "../context/UserContext";
import { Roles, UserTouristContext } from "../types/auth";

vi.mock("@stripe/stripe-js", async () => (await import("../test/stripe")).stripeJs);
vi.mock("@stripe/react-stripe-js", async () => (await import("../test/stripe")).reactStripe);

const tourist: UserTouristContext = {
  id: "t1",
  name: "Ana",
  token: "jwt",
  role: Roles.Tourist,
  userIdentity: { id: "i1", name: "Ana Pérez", identityDocument: "A123", nationality: "Cuban" },
};

const pending = {
  id: "r1",
  status: "PendingPayment",
  amount: 450,
  currency: "USD",
  clientSecret: "pi_1_secret_2",
  expiresAt: "2099-01-01T00:00:00Z",
  paymentStatus: "Pending",
};

const routes = (extra: Parameters<typeof fakeApi>[0] = {}) =>
  fakeApi({
    "payments/config": { body: { publishableKey: "pk_test_1" } },
    "Agency/a1": { body: { id: "a1", name: "Sol", cancellationPolicy: null } },
    "Settings/cancellation-policy": {
      body: [
        { daysBefore: 7, refundPercent: 100 },
        { daysBefore: 2, refundPercent: 50 },
      ],
    },
    "tourist/me/payment-methods": { body: [] },
    "POST ReserveTourist": { status: 201, body: pending },
    "POST ReserveTourist/r1/confirm": { body: { ...pending, status: "Confirmed" } },
    ...extra,
  });

const renderReserve = (reload = vi.fn()) =>
  render(
    <UserContext.Provider value={{ user: tourist, login: () => {}, logout: () => {} }}>
      <ReserveOnline
        id="offer1"
        agencyId="a1"
        availability={5}
        dates={{
          startDate: "2027-01-10T10:00:00Z",
          endDate: "2027-01-15T10:00:00Z",
          saleUntil: null,
        }}
        isSingleOffer
        loading={false}
        setLoading={() => {}}
        reload={reload}
      />
    </UserContext.Provider>
  );

const bodyOf = (api: ReturnType<typeof fakeApi>, path: RegExp) =>
  JSON.parse(
    (api.mock.calls.find(([u, init]) => path.test(u.toString()) && init?.method === "POST")![1]!
      .body as string) ?? "{}"
  );

describe("an online reserve", () => {
  beforeEach(() => stripeMock.confirmPayment.mockReset().mockResolvedValue({}));
  afterEach(() => vi.unstubAllGlobals());

  it("shows the cancellation policy, then pays with Stripe and confirms the reserve", async () => {
    const api = routes();
    vi.stubGlobal("fetch", api);
    const reload = vi.fn();
    renderReserve(reload);

    fireEvent.click(screen.getByRole("button", { name: /Reserve/ }));
    const form = await screen.findByRole("dialog");
    expect(within(form).getByText("Until 7 days before the trip: 100% back")).toBeInTheDocument();
    expect(within(form).getByText("The default policy of the platform")).toBeInTheDocument();
    expect(within(form).queryByText(/Credit card/)).not.toBeInTheDocument();
    fireEvent.click(within(form).getByRole("checkbox", { name: "Save for future payments" }));
    fireEvent.click(within(form).getByRole("button", { name: "Reserve" }));

    // the reserve waits for its payment, holding its places
    expect(await screen.findByText("Pay your reserve")).toBeInTheDocument();
    expect(screen.getByText(/Places held for/)).toBeInTheDocument();
    expect(bodyOf(api, /\/ReserveTourist$/i)).toMatchObject({
      id: "offer1",
      savePaymentMethod: true,
    });
    expect(bodyOf(api, /\/ReserveTourist$/i)).not.toHaveProperty("creditCard");

    fireEvent.click(await screen.findByRole("button", { name: /Pay \$450\.00/ }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/ReserveTourist\/r1\/confirm$/i),
        expect.objectContaining({ method: "POST" })
      )
    );
    expect(stripeMock.confirmPayment).toHaveBeenCalledWith(
      expect.objectContaining({ redirect: "if_required" })
    );
    await vi.waitFor(() => expect(reload).toHaveBeenCalled());
  });

  it("shows the error of the confirmation and keeps the payment open", async () => {
    vi.stubGlobal(
      "fetch",
      routes({
        "POST ReserveTourist/r1/confirm": {
          status: 400,
          body: { detail: "The payment of the reserve is not complete" },
        },
      })
    );
    renderReserve();

    fireEvent.click(screen.getByRole("button", { name: /Reserve/ }));
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Reserve" }));
    fireEvent.click(await screen.findByRole("button", { name: /Pay \$450\.00/ }));

    expect(await screen.findByText("The payment of the reserve is not complete")).toBeInTheDocument();
    expect(screen.getByText("Pay your reserve")).toBeInTheDocument();
  });

  it("charges the default saved method at once, without Stripe.js", async () => {
    const api = routes({
      "tourist/me/payment-methods": {
        body: [
          { id: "m1", type: "card", label: "Visa ···· 4242", isDefault: false, createdAt: "2026-01-01" },
          { id: "m2", type: "card", label: "Mastercard ···· 4444", isDefault: true, createdAt: "2026-02-01" },
        ],
      },
      "POST ReserveTourist": { status: 201, body: { ...pending, status: "Confirmed", clientSecret: null } },
    });
    vi.stubGlobal("fetch", api);
    const reload = vi.fn();
    renderReserve(reload);

    fireEvent.click(screen.getByRole("button", { name: /Reserve/ }));
    const form = await screen.findByRole("dialog");
    expect(await within(form).findByText(/charged at once/)).toBeInTheDocument();
    expect(within(form).getByRole("radio", { name: /Mastercard/ })).toBeChecked();
    fireEvent.click(within(form).getByRole("button", { name: "Reserve" }));

    await vi.waitFor(() => expect(reload).toHaveBeenCalled());
    expect(bodyOf(api, /\/ReserveTourist$/i)).toMatchObject({
      paymentMethodId: "m2",
      savePaymentMethod: false,
    });
    expect(screen.queryByText("Pay your reserve")).not.toBeInTheDocument();
    expect(stripeMock.confirmPayment).not.toHaveBeenCalled();
  });

  it("says that online payments are not configured without a publishable key", async () => {
    vi.stubGlobal("fetch", routes({ "payments/config": { body: { publishableKey: null } } }));
    renderReserve();

    fireEvent.click(screen.getByRole("button", { name: /Reserve/ }));
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Reserve" }));

    expect(await screen.findByText("Online payments are not configured")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Pay \$450\.00/ })).not.toBeInTheDocument();
  });
});
