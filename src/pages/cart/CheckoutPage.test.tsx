import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import CheckoutPage from "./CheckoutPage";
import { fakeApi } from "../../test/api";
import { stripeMock } from "../../test/stripe";
import { cartItem, renderWithCart, savedCart } from "../../test/cart";

vi.mock("@stripe/stripe-js", async () => (await import("../../test/stripe")).stripeJs);
vi.mock("@stripe/react-stripe-js", async () => (await import("../../test/stripe")).reactStripe);

const pending = {
  reserveIds: ["r1", "r2"],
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
    "Agency/a1": { body: { id: "a1", name: "Sol", cancellationPolicy: [{ daysBefore: 10, refundPercent: 80 }] } },
    "Agency/a2": { body: { id: "a2", name: "Mar", cancellationPolicy: null } },
    "Settings/cancellation-policy": { body: [{ daysBefore: 7, refundPercent: 100 }] },
    "tourist/me/payment-methods": { body: [] },
    Traveler: { body: [{ id: "tr1", name: "Luis Gómez", identityDocument: "B456" }] },
    "POST Traveler": { status: 409, body: { detail: "The traveler is already saved" } },
    "POST Checkout": { status: 201, body: pending },
    "POST ReserveTourist/r1/confirm": { body: { id: "r1", status: "Confirmed" } },
    ...extra,
  });

const ritz = cartItem();
const caribbean = cartItem({
  id: "p1",
  isSingleOffer: false,
  name: "Caribbean week",
  agencyId: "a2",
  price: 250,
  startDate: null,
  endDate: null,
});

const renderCheckout = (items = [ritz, caribbean]) =>
  render(renderWithCart(<CheckoutPage />, { path: "/checkout", items }));

const bodyOf = (api: ReturnType<typeof fakeApi>, path: RegExp) =>
  JSON.parse(
    api.mock.calls.find(([u, init]) => path.test(u.toString()) && init?.method === "POST")![1]!
      .body as string
  );

const payButton = () => screen.getByRole("button", { name: /^Pay / });

// the date of the trip of an item without dates, typed in its picker
const chooseDate = (item: HTMLElement, date: string) => {
  const input = within(item).getByRole("textbox", { name: "Travel date" });
  fireEvent.mouseDown(input);
  fireEvent.change(input, { target: { value: date } });
  fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
};

describe("the checkout of the cart", () => {
  beforeEach(() => stripeMock.confirmPayment.mockReset().mockResolvedValue({}));
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("sends the people once and the positions of who travels in each item", async () => {
    const api = routes({ "POST Checkout": { status: 201, body: { ...pending, status: "Confirmed", clientSecret: null } } });
    vi.stubGlobal("fetch", api);
    renderCheckout();

    // each item with the policy of its agency, or the platform's
    const ritzItem = screen.getByRole("region", { name: "Summer at the Ritz" });
    const caribbeanItem = screen.getByRole("region", { name: "Caribbean week" });
    expect(await within(ritzItem).findByText("Until 10 days before the trip: 80% back")).toBeInTheDocument();
    expect(await within(caribbeanItem).findByText("The default policy of the platform")).toBeInTheDocument();

    // a saved traveler
    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Saved travelers" }));
    fireEvent.click(await screen.findByTitle("Luis Gómez · B456"));
    // and a new person
    fireEvent.click(screen.getByRole("button", { name: /Add a person/ }));
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Marta Ruiz" } });
    fireEvent.change(screen.getByLabelText("Identity document"), { target: { value: "C789" } });
    fireEvent.change(screen.getByLabelText("Nationality"), { target: { value: "Spanish" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Save the new people as travelers" }));

    // everyone travels in every item by default; the tourist does not go to the Caribbean
    expect(await within(ritzItem).findByRole("checkbox", { name: "Marta Ruiz" })).toBeChecked();
    expect(within(ritzItem).getByText("$100.00 × 3 = $300.00")).toBeInTheDocument();
    fireEvent.click(within(caribbeanItem).getByRole("checkbox", { name: "Ana Pérez (you)" }));
    expect(within(caribbeanItem).getByText("$250.00 × 2 = $500.00")).toBeInTheDocument();
    expect(payButton()).toHaveTextContent("Pay $800.00");

    // without the date of the trip it does not pay
    fireEvent.click(payButton());
    expect(await within(caribbeanItem).findByText("Choose the date of the trip")).toBeInTheDocument();
    expect(api.mock.calls.some(([u]) => /\/checkout$/i.test(u.toString()))).toBe(false);

    chooseDate(caribbeanItem, "20/01/2099");
    fireEvent.click(payButton());

    await waitFor(() => expect(screen.getByText("Went to the route")).toBeInTheDocument());
    const body = bodyOf(api, /\/checkout$/i);
    expect(body.people).toEqual([
      { identity: { name: "Ana Pérez", identityDocument: "A123", nationality: "Cuban" } },
      { travelerId: "tr1" },
      { identity: { name: "Marta Ruiz", identityDocument: "C789", nationality: "Spanish" } },
    ]);
    expect(body.items).toEqual([
      { id: "o1", isSingleOffer: true, people: [0, 1, 2] },
      { id: "p1", isSingleOffer: false, travelDate: expect.stringMatching(/^2099-01-(19|20)/), people: [1, 2] },
    ]);
    expect(body.savePaymentMethod).toBe(false);
    expect(body).not.toHaveProperty("paymentMethodId");
    // the new person saved as a traveler (already saved: 409, ignored)
    expect(bodyOf(api, /\/traveler$/i)).toEqual({ name: "Marta Ruiz", identityDocument: "C789", nationality: "Spanish" });
    expect(savedCart()).toEqual([]);
  });

  it("charges the default saved method at once and clears the cart", async () => {
    const api = routes({
      "tourist/me/payment-methods": {
        body: [
          { id: "m1", type: "card", label: "Visa ···· 4242", isDefault: false, createdAt: "2026-01-01" },
          { id: "m2", type: "card", label: "Mastercard ···· 4444", isDefault: true, createdAt: "2026-02-01" },
        ],
      },
      "POST Checkout": { status: 201, body: { ...pending, status: "Confirmed", clientSecret: null } },
    });
    vi.stubGlobal("fetch", api);
    renderCheckout([ritz]);

    expect(await screen.findByRole("radio", { name: /Mastercard/ })).toBeChecked();
    expect(screen.getByText(/charged at once/)).toBeInTheDocument();
    await waitFor(() => expect(payButton()).toBeEnabled());
    fireEvent.click(payButton());

    await waitFor(() => expect(screen.getByText("Went to the route")).toBeInTheDocument());
    expect(bodyOf(api, /\/checkout$/i)).toMatchObject({
      items: [{ id: "o1", isSingleOffer: true, people: [0] }],
      paymentMethodId: "m2",
      savePaymentMethod: false,
    });
    expect(savedCart()).toEqual([]);
    expect(stripeMock.confirmPayment).not.toHaveBeenCalled();
  });

  it("pays in Stripe and confirms the whole cart with its first reserve", async () => {
    const api = routes();
    vi.stubGlobal("fetch", api);
    renderCheckout([ritz]);

    await waitFor(() => expect(payButton()).toBeEnabled());
    fireEvent.click(screen.getByRole("checkbox", { name: "Save for future payments" }));
    fireEvent.click(payButton());

    expect(await screen.findByText("Pay your cart")).toBeInTheDocument();
    expect(bodyOf(api, /\/checkout$/i)).toMatchObject({ savePaymentMethod: true });
    fireEvent.click(await screen.findByRole("button", { name: /Pay \$450\.00/ }));

    await waitFor(() => expect(screen.getByText("Went to the route")).toBeInTheDocument());
    expect(api).toHaveBeenCalledWith(
      expect.stringMatching(/\/ReserveTourist\/r1\/confirm$/i),
      expect.objectContaining({ method: "POST" })
    );
    expect(stripeMock.confirmPayment).toHaveBeenCalled();
    expect(savedCart()).toEqual([]);
  });

  it("shows the reason of the API and keeps the cart", async () => {
    vi.stubGlobal(
      "fetch",
      routes({
        "POST Checkout": {
          status: 400,
          body: {
            detail: "Summer at the Ritz has no places for so many people",
            errors: { "people[0].identity.name": ["The name is too long"] },
          },
        },
      })
    );
    renderCheckout([ritz]);

    await waitFor(() => expect(payButton()).toBeEnabled());
    fireEvent.click(payButton());

    expect(await screen.findByText("Summer at the Ritz has no places for so many people")).toBeInTheDocument();
    expect(screen.getByText("The name is too long")).toBeInTheDocument();
    expect(savedCart()).toHaveLength(1);
    expect(screen.queryByText("Went to the route")).not.toBeInTheDocument();
  });

  it("never lets more people travel in an item than its places", async () => {
    vi.stubGlobal("fetch", routes());
    renderCheckout([cartItem({ availability: 1 })]);

    fireEvent.click(screen.getByRole("button", { name: /Add a person/ }));
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Marta Ruiz" } });

    const item = screen.getByRole("region", { name: "Summer at the Ritz" });
    expect(within(item).getByText("Only 1 place left: uncheck someone")).toBeInTheDocument();
    fireEvent.click(within(item).getByRole("checkbox", { name: "Ana Pérez (you)" }));
    expect(within(item).queryByText(/uncheck someone/)).not.toBeInTheDocument();
    // the one unchecked cannot come back while the item is full
    expect(within(item).getByRole("checkbox", { name: "Ana Pérez (you)" })).toBeDisabled();
  });

  it("warns about mixed currencies before paying", async () => {
    vi.stubGlobal("fetch", routes());
    renderCheckout([ritz, cartItem({ id: "o2", name: "Ski week", currency: "EUR" })]);

    expect(screen.getByText(/prices in USD, EUR/)).toBeInTheDocument();
    await screen.findAllByText("Until 10 days before the trip: 80% back");
    expect(payButton()).toBeDisabled();
  });
});
