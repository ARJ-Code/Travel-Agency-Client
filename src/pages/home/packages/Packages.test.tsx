import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import Packages from "./Packages";
import { fakeApi } from "../../../test/api";

const image = { id: "i", name: "pool", url: "pool.jpg" };

const hotelOffer = (price: number) => ({
  name: "Summer at the Ritz",
  description: "Seven nights by the pool",
  availability: 10,
  reserved: 3,
  price,
  startDate: Date.now() + 86400000,
  endDate: Date.now() + 8 * 86400000,
  image,
  hotel: { name: "The Ritz", category: 4, image },
  facilities: [{ name: "Breakfast" }],
});

const pack = (id: string, name: string, price: number) => ({
  id,
  name,
  description: "A week away",
  discount: 0,
  hotelOffers: [hotelOffer(price)],
  excursionOffers: [],
  flightOffers: [],
});

describe("the catalog of packages", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({
      Package: {
        body: [pack("p1", "Cheap week", 1000), pack("p2", "Luxury week", 3000)],
        total: 2,
      },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  const packagesUrl = () =>
    api.mock.calls
      .map(([input]) => decodeURIComponent(input.toString()))
      .find((url) => url.toLowerCase().includes("/package?"));

  it("asks the server for the first page of packages of several offers", async () => {
    render(
      <MemoryRouter>
        <Packages />
      </MemoryRouter>
    );

    expect(await screen.findByText("Cheap week")).toBeInTheDocument();
    expect(screen.getByText("Luxury week")).toBeInTheDocument();

    const url = packagesUrl();
    expect(url).toContain("$top=10");
    expect(url).toContain("$skip=0");
    expect(url).toContain("isSingleOffer eq false");
    expect(url).toContain("hotelOffers/all(o: o/availability sub o/reserved gt 0)");
  });

  it("searches on the name and never asks the server for the price", async () => {
    render(
      <MemoryRouter initialEntries={["/?search=week"]}>
        <Packages />
      </MemoryRouter>
    );

    expect(await screen.findByText("Cheap week")).toBeInTheDocument();

    const url = packagesUrl();
    expect(url).toContain("contains(name,'week')");
    expect(url).not.toMatch(/price (ge|le)/);
  });
});
