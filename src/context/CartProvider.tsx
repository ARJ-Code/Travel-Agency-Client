import { FC, ReactNode, useContext, useEffect, useState } from "react";
import { UserContext } from "./UserContext";
import { CartContext, cartKey, MAX_CART_ITEMS } from "./CartContext";
import { Roles } from "../types/auth";
import { CartItem } from "../types/cart";

const storageKey = (userId: string) => `cart:${userId}`;

// the storage may be blocked or hold something else: then the cart is empty
const load = (userId: string | undefined): CartItem[] => {
  if (!userId) return [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(userId)) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const save = (userId: string, items: CartItem[]) => {
  try {
    if (items.length === 0) localStorage.removeItem(storageKey(userId));
    else localStorage.setItem(storageKey(userId), JSON.stringify(items));
  } catch {
    // the cart lives only in memory
  }
};

// The cart of the logged tourist, kept in the browser (localStorage, one per
// tourist). It can mix offers and packages of several agencies; the checkout
// pays it with one payment.
export const CartProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useContext(UserContext);
  const userId = user?.role === Roles.Tourist ? user.id : undefined;

  const [owner, setOwner] = useState(userId);
  const [items, setItems] = useState<CartItem[]>(() => load(userId));
  // another tourist logged in (or out): their cart
  if (owner !== userId) {
    setOwner(userId);
    setItems(load(userId));
  }

  // the cart changed in another tab
  useEffect(() => {
    if (!userId) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey(userId)) setItems(load(userId));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [userId]);

  const update = (next: CartItem[]) => {
    if (!userId) return;
    setItems(next);
    save(userId, next);
  };

  const has = (item: Pick<CartItem, "id" | "isSingleOffer">) =>
    items.some((x) => cartKey(x) === cartKey(item));

  return (
    <CartContext.Provider
      value={{
        items,
        enabled: !!userId,
        add: (item) => {
          if (!has(item) && items.length < MAX_CART_ITEMS) update([...items, item]);
        },
        remove: (item) => update(items.filter((x) => cartKey(x) !== cartKey(item))),
        clear: () => update([]),
        has,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
