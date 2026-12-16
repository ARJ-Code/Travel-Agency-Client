import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CartPage from "./CartPage";
import { cartItem, renderWithCart, savedCart } from "../../test/cart";

describe("the cart page", () => {
  afterEach(() => localStorage.clear());

  it("lists the items with their price per person and the estimated total", () => {
    render(
      renderWithCart(<CartPage />, {
        path: "/cart",
        items: [
          cartItem(),
          cartItem({ id: "p1", isSingleOffer: false, name: "Caribbean week", price: 250.5, startDate: null, endDate: null }),
        ],
      })
    );

    expect(screen.getByText("Summer at the Ritz")).toBeInTheDocument();
    expect(screen.getByText("$100.00 per person")).toBeInTheDocument();
    expect(screen.getByText("Caribbean week")).toBeInTheDocument();
    expect(screen.getByText("Package")).toBeInTheDocument();
    // without dates it can be booked any day
    expect(screen.getByText(/Any day/)).toBeInTheDocument();
    expect(screen.getByText("$350.50")).toBeInTheDocument();
    expect(screen.queryByText(/one payment takes only one currency/)).not.toBeInTheDocument();
  });

  it("removes an item and goes to the checkout", () => {
    render(renderWithCart(<CartPage />, { path: "/cart", items: [cartItem(), cartItem({ id: "o2", name: "Ski week" })] }));

    fireEvent.click(screen.getByRole("button", { name: "Remove Summer at the Ritz" }));
    expect(screen.queryByText("Summer at the Ritz")).not.toBeInTheDocument();
    expect(savedCart()).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Checkout" }));
    expect(screen.getByText("Went to the route")).toBeInTheDocument();
  });

  it("warns about items of different currencies", () => {
    render(
      renderWithCart(<CartPage />, {
        path: "/cart",
        items: [cartItem(), cartItem({ id: "o2", currency: "EUR" })],
      })
    );

    expect(screen.getByText(/prices in USD, EUR/)).toBeInTheDocument();
  });

  it("links to the catalog when it is empty", () => {
    render(renderWithCart(<CartPage />, { path: "/cart" }));

    expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Browse packages" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Browse offers" }));
    expect(screen.getByText("Went to the route")).toBeInTheDocument();
  });
});
