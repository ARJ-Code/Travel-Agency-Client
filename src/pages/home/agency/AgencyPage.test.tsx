import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import AgencyPage from "./AgencyPage";
import { fakeApi } from "../../../test/api";

const id = "6f9619ff-8b86-d011-b42d-00cf4fc964ff";

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={[`/agencies/${id}`]}>
      <Routes>
        <Route path="/agencies/:id" element={<AgencyPage />} />
      </Routes>
    </MemoryRouter>
  );

describe("the public page of an agency", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows the agency and the offers it has on sale", async () => {
    const api = fakeApi({
      [`Agency/${id}`]: {
        body: {
          id,
          name: "Sol Travel",
          description: "Trips around the island",
          logoUrl: null,
          address: "23 and L, Havana",
          countryCode: "CU",
          phone: "+53 7 832 7000",
          contactEmail: "info@sol.com",
          website: "https://sol.com",
        },
      },
      HotelOffer: {
        body: [{ id: "o1", name: "Summer at the Ritz", price: 1200, currency: "USD", image: null }],
        total: 8,
      },
    });
    vi.stubGlobal("fetch", api);
    renderPage();

    expect(await screen.findByRole("heading", { name: "Sol Travel" })).toBeInTheDocument();
    expect(screen.getByText("Trips around the island")).toBeInTheDocument();
    expect(await screen.findByText("Summer at the Ritz")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all 8 in the catalog" })).toHaveAttribute(
      "href",
      `/offer/hotel?agency=${id}`
    );

    const offers = api.mock.calls
      .map(([input]) => decodeURIComponent(input.toString()))
      .filter((url) => /\/(Hotel|Excursion|Flight)Offer\?/i.test(url));
    expect(offers).toHaveLength(3);
    for (const url of offers) {
      expect(url).toContain(`agencyId eq ${id}`);
      expect(url).not.toMatch(/\$expand=[^&]*agency/i);
    }
  });

  it("says when the agency cannot be shown", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        [`Agency/${id}`]: { status: 404, body: { title: "Not Found", detail: "The agency was not found" } },
      })
    );
    renderPage();

    expect(await screen.findByText("Agency not found")).toBeInTheDocument();
    expect(screen.getByText("The agency was not found")).toBeInTheDocument();
  });
});
