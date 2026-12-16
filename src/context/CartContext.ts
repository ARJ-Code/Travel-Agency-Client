import { createContext, useContext } from "react";
import { CartItem } from "../types/cart";

// the API takes up to 20 items in a checkout
export const MAX_CART_ITEMS = 20;

export interface CartContextValue {
  items: CartItem[];
  // false for anyone but a tourist: there is no cart
  enabled: boolean;
  add: (item: CartItem) => void;
  remove: (item: Pick<CartItem, "id" | "isSingleOffer">) => void;
  clear: () => void;
  has: (item: Pick<CartItem, "id" | "isSingleOffer">) => boolean;
}

// the cart of the logged tourist; CartProvider holds it
export const CartContext = createContext<CartContextValue>({
  items: [],
  enabled: false,
  add: () => {},
  remove: () => {},
  clear: () => {},
  has: () => false,
});

export const useCart = () => useContext(CartContext);

// an offer and a package may share an id: both make the key of an item
export const cartKey = (item: Pick<CartItem, "id" | "isSingleOffer">) =>
  `${item.isSingleOffer ? "offer" : "package"}:${item.id}`;
