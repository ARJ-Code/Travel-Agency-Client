import { describe, expect, it } from "vitest";
import {
  buildDuration,
  formatMoney,
  formatTotals,
  moneyParts,
  packageImage,
  placeAddress,
} from "./format";
import { Flight, TouristPlace } from "../types/services";
import { offer, pack } from "../test/builders";
import { FlightOfferType, HotelOfferType } from "../types/offers";

describe("format", () => {
  it("writes an address without repeating the city or the country", () => {
    const place = {
      address: "Northern Arizona, United States",
      city: { name: "Flagstaff", country: "United States" },
    } as TouristPlace;

    expect(placeAddress(place)).toBe(
      "Northern Arizona, United States, Flagstaff"
    );
  });

  it("writes a duration in hours and minutes", () => {
    expect(buildDuration({ duration: 2 * 3600000 } as Flight)).toBe("2 hours");
    expect(buildDuration({ duration: 5400000 } as Flight)).toBe(
      "1 hours and 30 minutes"
    );
  });

  it("writes amounts with their currency", () => {
    expect(formatMoney(1200.5, "USD")).toBe("$1,200.50");
    expect(formatMoney(80, "EUR")).toBe("€80.00");
    expect(moneyParts(1200.5, "USD")).toEqual({ symbol: "$", amount: "1,200.50" });
  });

  it("adds totals up in cents, by currency", () => {
    expect(formatTotals([{ price: 0.1, currency: "USD" }, { price: 0.2, currency: "USD" }])).toBe("$0.30");
    expect(
      formatTotals([
        { price: 10, currency: "USD" },
        { price: 5.5, currency: "EUR" },
      ])
    ).toBe("$10.00 + €5.50");
    expect(formatTotals([])).toBe("$0.00");
  });

  it("shows a package with the image of its first offer", () => {
    const image = { id: "i", name: "beach", url: "beach.jpg" };
    const p = pack({
      hotelOffers: [offer({ image }) as HotelOfferType],
      flightOffers: [offer({}) as FlightOfferType],
    });

    expect(packageImage(p)).toBe("beach.jpg");
    expect(packageImage(pack({}))).toBeUndefined();
  });
});
