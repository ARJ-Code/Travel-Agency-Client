import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import AddToCart from "./AddToCart";
import { cartItem, renderWithCart, savedCart } from "../test/cart";

describe("the add to cart button", () => {
  afterEach(() => localStorage.clear());

  it("adds the offer to the cart of the tourist, then goes to the cart", () => {
    render(renderWithCart(<AddToCart item={cartItem()} />, { path: "/offer/hotel" }));

    fireEvent.click(screen.getByRole("button", { name: /Add to cart/ }));
    expect(savedCart()).toEqual([cartItem()]);

    fireEvent.click(screen.getByRole("button", { name: /In cart/ }));
    expect(screen.getByText("Went to the route")).toBeInTheDocument();
  });

  it("cannot add an item without places", () => {
    render(renderWithCart(<AddToCart item={cartItem({ availability: 0 })} />, { path: "/offer/hotel" }));

    expect(screen.getByRole("button", { name: /Add to cart/ })).toBeDisabled();
  });

  it("is not there for visitors", () => {
    render(
      <MemoryRouter>
        <AddToCart item={cartItem()} />
      </MemoryRouter>
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
