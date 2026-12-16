import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { CartProvider } from "./CartProvider";
import { useCart } from "./CartContext";
import { UserContext } from "./UserContext";
import { Roles, User } from "../types/auth";
import { CartItem } from "../types/cart";

const tourist = (id: string): User => ({ id, name: "Ana", token: "jwt", role: Roles.Tourist });

const ritz: CartItem = {
  id: "o1",
  isSingleOffer: true,
  name: "Summer at the Ritz",
  agencyId: "a1",
  price: 100,
  currency: "USD",
  availability: 5,
};

const Probe = () => {
  const { items, enabled, add, remove, clear } = useCart();
  return (
    <div>
      <span>{enabled ? "enabled" : "disabled"}</span>
      <span>{items.length} items</span>
      <button onClick={() => add(ritz)}>add</button>
      <button onClick={() => add({ ...ritz, isSingleOffer: false, name: "Package" })}>add package</button>
      <button onClick={() => remove(ritz)}>remove</button>
      <button onClick={clear}>clear</button>
    </div>
  );
};

// the user can change, as when another tourist logs in
const App = ({ first }: { first: User | null }) => {
  const [user, setUser] = useState<User | null>(first);
  return (
    <UserContext.Provider value={{ user, login: setUser, logout: () => setUser(null) }}>
      <CartProvider>
        <Probe />
      </CartProvider>
      <button onClick={() => setUser(tourist("t2"))}>switch</button>
    </UserContext.Provider>
  );
};

describe("the cart", () => {
  afterEach(() => localStorage.clear());

  it("adds an item once and removes it, keeping it per tourist in localStorage", () => {
    render(<App first={tourist("t1")} />);

    fireEvent.click(screen.getByText("add"));
    fireEvent.click(screen.getByText("add"));
    expect(screen.getByText("1 items")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("cart:t1")!)).toEqual([ritz]);

    // an offer and a package with the same id are different items
    fireEvent.click(screen.getByText("add package"));
    expect(screen.getByText("2 items")).toBeInTheDocument();

    fireEvent.click(screen.getByText("remove"));
    expect(screen.getByText("1 items")).toBeInTheDocument();
    fireEvent.click(screen.getByText("clear"));
    expect(screen.getByText("0 items")).toBeInTheDocument();
    expect(localStorage.getItem("cart:t1")).toBeNull();
  });

  it("loads the saved cart of the tourist and changes it when another one logs in", () => {
    localStorage.setItem("cart:t1", JSON.stringify([ritz]));
    render(<App first={tourist("t1")} />);

    expect(screen.getByText("1 items")).toBeInTheDocument();
    fireEvent.click(screen.getByText("switch"));
    expect(screen.getByText("0 items")).toBeInTheDocument();
    expect(localStorage.getItem("cart:t1")).not.toBeNull();
  });

  it("ignores a broken saved cart", () => {
    localStorage.setItem("cart:t1", "{not json");
    render(<App first={tourist("t1")} />);

    expect(screen.getByText("0 items")).toBeInTheDocument();
  });

  it("has no cart for the users that are not tourists", () => {
    render(<App first={{ id: "u1", name: "Bob", token: "jwt", role: Roles.AdminAgency }} />);

    fireEvent.click(screen.getByText("add"));
    expect(screen.getByText("disabled")).toBeInTheDocument();
    expect(screen.getByText("0 items")).toBeInTheDocument();
  });
});
