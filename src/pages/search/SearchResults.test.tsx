import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { fakeApi } from "../../test/api";
import SearchForm from "./SearchForm";
import SearchResults from "./SearchResults";

afterEach(() => vi.unstubAllGlobals());

it("searches from the landing form, pages on the server and resets the page when filters change", async () => {
  const api = fakeApi({ search: { body: [{ id: "trip", type: "hotel", name: "Bay stay",
    agencyId: "agency", agencyName: "Island tours", availablePlaces: 5,
    price: 10, currency: "USD", likes: 2, dislikes: 0 }], total: 18 } });
  vi.stubGlobal("fetch", api);
  render(<MemoryRouter><Routes>
    <Route path="/" element={<SearchForm />} />
    <Route path="/search" element={<SearchResults />} />
  </Routes></MemoryRouter>);
  fireEvent.change(screen.getByLabelText("Destination city"), { target: { value: "Samaná" } });
  fireEvent.change(screen.getByLabelText("People"), { target: { value: "3" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  await screen.findByText("Bay stay");
  const lastQuery = () => api.mock.calls.map(([url]) => new URL(String(url)))
    .filter(url => url.pathname === "/search").at(-1)?.searchParams;
  expect(lastQuery()?.get("city")).toBe("Samaná");
  expect(lastQuery()?.get("people")).toBe("3");
  expect(lastQuery()?.get("$count")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "Page 2" }));
  await waitFor(() => expect(lastQuery()?.get("$skip")).toBe("10"));
  fireEvent.change(screen.getByLabelText("Maximum price"), { target: { value: "20" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  await waitFor(() => expect(lastQuery()?.get("maxPrice")).toBe("20"));
  expect(lastQuery()?.get("$skip")).toBe("0");
});

it("opens the catalog detail of a result, read by its id", async () => {
  const api = fakeApi({
    search: { body: [{ id: "01a27a89-ed5a-7521-9890-4a13625a5462", type: "hotel", name: "Bay stay",
      description: "Sea view", agencyId: "agency", agencyName: "Island tours", availablePlaces: 5,
      price: 10, currency: "USD", likes: 0, dislikes: 0 }], total: 1 },
    hotelOffer: { body: [{ id: "01a27a89-ed5a-7521-9890-4a13625a5462", name: "Bay stay", description: "Sea view",
      availability: 5, reserved: 0, price: 10, currency: "USD", agencyId: "agency",
      startDate: "2027-01-10T10:00:00+00:00", endDate: "2027-01-15T10:00:00+00:00",
      image: { id: "i", name: "i", url: "x.png" }, facilities: [{ id: "f", name: "Breakfast" }],
      hotel: { id: "h", name: "Ocean Hotel", category: 4, image: { id: "i", name: "i", url: "x.png" } } }] },
  });
  vi.stubGlobal("fetch", api);
  render(<MemoryRouter initialEntries={["/search"]}><Routes>
    <Route path="/search" element={<SearchResults />} />
  </Routes></MemoryRouter>);
  fireEvent.click(await screen.findByRole("button", { name: /Details/ }));
  expect(await screen.findByText("Breakfast")).toBeInTheDocument();
  expect(screen.getByRole("dialog")).toHaveTextContent("Ocean Hotel");
  const detail = api.mock.calls.map(([url]) => new URL(String(url)))
    .find(url => url.pathname.toLowerCase() === "/hoteloffer");
  expect(detail?.searchParams.get("$filter")).toContain("01a27a89-ed5a-7521-9890-4a13625a5462");
});

it("clears the whole search, shown only while there is one", async () => {
  const api = fakeApi({ search: { body: [], total: 0 } });
  vi.stubGlobal("fetch", api);
  render(<MemoryRouter initialEntries={["/search?city=Paris&people=2&type=hotel&maxPrice=50"]}><Routes>
    <Route path="/search" element={<SearchResults />} />
  </Routes></MemoryRouter>);
  fireEvent.click(await screen.findByRole("button", { name: /Clear search/ }));
  const lastQuery = () => api.mock.calls.map(([url]) => new URL(String(url)))
    .filter(url => url.pathname === "/search").at(-1)?.searchParams;
  await waitFor(() => expect(lastQuery()?.get("city")).toBeNull());
  expect(lastQuery()?.get("type")).toBeNull();
  expect(lastQuery()?.get("maxPrice")).toBeNull();
  expect((screen.getByLabelText("Destination city") as HTMLInputElement).value).toBe("");
  expect(screen.queryByRole("button", { name: /Clear search/ })).toBeNull();
});
