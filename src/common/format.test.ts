import { describe, expect, it } from "vitest";
import { buildDuration, packageImage, placeAddress } from "./format";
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
