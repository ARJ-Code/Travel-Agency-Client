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
  await waitFor(() => expect(lastQuery()?.get("$skip")).toBe("12"));
  fireEvent.change(screen.getByLabelText("Maximum price"), { target: { value: "20" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  await waitFor(() => expect(lastQuery()?.get("maxPrice")).toBe("20"));
  expect(lastQuery()?.get("$skip")).toBe("0");
});
