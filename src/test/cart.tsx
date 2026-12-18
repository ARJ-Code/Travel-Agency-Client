import { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import { UserContext } from "../context/UserContext";
import { CartProvider } from "../context/CartProvider";
import { Roles, UserTouristContext } from "../types/auth";
import { CartItem } from "../types/cart";

// a logged tourist with a cart saved in localStorage, for the pages of the
// cart; the other routes show their path, to check where the page went
export const cartTourist: UserTouristContext = {
  id: "t1",
  name: "Ana",
  token: "jwt",
  role: Roles.Tourist,
  userIdentity: { id: "i1", name: "Ana Pérez", identityDocument: "A123", nationalityCode: "CU" },
};

export const cartItem = (item: Partial<CartItem> = {}): CartItem => ({
  id: "o1",
  isSingleOffer: true,
  name: "Summer at the Ritz",
  agencyId: "a1",
  price: 100,
  currency: "USD",
  startDate: "2099-01-10T10:00:00Z",
  endDate: "2099-01-15T10:00:00Z",
  saleUntil: null,
  availability: 5,
  ...item,
});

export const savedCart = () => JSON.parse(localStorage.getItem(`cart:${cartTourist.id}`) ?? "[]");

export const renderWithCart = (
  page: ReactNode,
  { path, items = [] }: { path: string; items?: CartItem[] }
) => {
  localStorage.setItem(`cart:${cartTourist.id}`, JSON.stringify(items));
  return (
    <UserContext.Provider value={{ user: cartTourist, login: () => {}, logout: () => {} }}>
      <CartProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={path} element={page} />
            <Route path="*" element={<div>Went to the route</div>} />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    </UserContext.Provider>
  );
};
