import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import HotelOffer from "./HotelOffer";
import { fakeApi } from "../../../test/api";
import i18n from "../../../i18n";

const image = { id: "i", name: "pool", url: "pool.jpg" };

const ritzOffer = {
  id: "o1",
  name: "Summer at the Ritz",
  description: "Seven nights by the pool",
  availability: 10,
  reserved: 3,
  price: 1200,
  currency: "USD",
  startDate: new Date(Date.now() + 86400000).toISOString(),
  endDate: new Date(Date.now() + 8 * 86400000).toISOString(),
  image,
  hotel: {
    id: "h1",
    name: "The Ritz",
    category: 4,
    image,
    touristPlace: { name: "Rocky Mountains", description: "Peaks", image },
  },
  reactions: [],
  facilities: [{ id: "f1", name: "Breakfast" }],
  agencyId: "6f9619ff-8b86-d011-b42d-00cf4fc964ff",
};

describe("the catalog of hotel offers", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({ HotelOffer: { body: [ritzOffer], total: 1 } });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("asks the server for the first page of offers with places", async () => {
    render(
      <MemoryRouter>
        <HotelOffer />
      </MemoryRouter>
    );

    await screen.findByText("Summer at the Ritz");
    const offersUrl = api.mock.calls
      .map(([input]) => decodeURIComponent(input.toString()))
      .find((url) => url.toLowerCase().includes("/hoteloffer?"));

    expect(offersUrl).toContain("$top=10");
    expect(offersUrl).toContain("$skip=0");
    expect(offersUrl).toContain("$count=true");
    expect(offersUrl).toContain("availability sub reserved gt 0");
    expect(offersUrl).not.toContain("odata/");
  });

  it("shows the offer as a pass and opens its detail", async () => {
    render(
      <MemoryRouter>
        <HotelOffer />
      </MemoryRouter>
    );

    expect(await screen.findByText("Summer at the Ritz")).toBeInTheDocument();
    expect(screen.getByText("7 left")).toBeInTheDocument();
    expect(screen.getByText("1,200.00")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Details/ }));

    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByText("Hotel offer")).toBeInTheDocument();
    expect(within(sheet).getByText("Breakfast")).toBeInTheDocument();
    expect(within(sheet).getByText("The Ritz")).toBeInTheDocument();
    expect(within(sheet).getByRole("link", { name: "See the agency" })).toHaveAttribute(
      "href",
      "/agencies/6f9619ff-8b86-d011-b42d-00cf4fc964ff"
    );
  });

  it("lists the offers of an agency, without expanding it", async () => {
    render(
      <MemoryRouter initialEntries={["/offer/hotel?agency=6f9619ff-8b86-d011-b42d-00cf4fc964ff"]}>
        <HotelOffer />
      </MemoryRouter>
    );

    await screen.findByText("Summer at the Ritz");
    const offersUrl = api.mock.calls
      .map(([input]) => decodeURIComponent(input.toString()))
      .find((url) => url.toLowerCase().includes("/hoteloffer?"));

    expect(offersUrl).toContain("agencyId eq 6f9619ff-8b86-d011-b42d-00cf4fc964ff");
    expect(offersUrl).toMatch(/\$select=[^&]*agencyId/);
    expect(offersUrl).not.toMatch(/\$expand=[^&]*agency\b/i);
  });
  it("speaks Spanish and asks the API in Spanish", async () => {
    await i18n.changeLanguage("es");
    try {
      render(
        <MemoryRouter>
          <HotelOffer />
        </MemoryRouter>
      );

      expect(await screen.findByText("Quedan 7")).toBeInTheDocument();
      expect(screen.getByText("1200,00")).toBeInTheDocument();
      const init = (api.mock.calls[0] as unknown[])[1] as RequestInit;
      expect(init.headers).toMatchObject({ "Accept-Language": "es" });
    } finally {
      await i18n.changeLanguage("en");
    }
  });
});
