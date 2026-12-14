import { describe, expect, it } from "vitest";
import { offerAvailability } from "./functions";
import {
  availablePackageFilter,
  getPackageAvailability,
} from "../packages/functions";
import { offer, pack } from "../../test/builders";
import { FlightOfferType, HotelOfferType } from "../../types/offers";

describe("availability", () => {
  it("leaves the places that are not reserved", () => {
    expect(offerAvailability(offer({ availability: 10, reserved: 4 }))).toBe(6);
  });

  it("gives a package the places of its fullest offer", () => {
    const p = pack({
      hotelOffers: [offer({ availability: 10, reserved: 2 }) as HotelOfferType],
      flightOffers: [offer({ availability: 5, reserved: 4 }) as FlightOfferType],
    });

    expect(getPackageAvailability(p)).toBe(1);
  });


  it("asks the server for packages whose offers all have places", () => {
    expect(availablePackageFilter).toBe(
      "hotelOffers/all(o: o/availability sub o/reserved gt 0) and " +
        "excursionOffers/all(o: o/availability sub o/reserved gt 0) and " +
        "flightOffers/all(o: o/availability sub o/reserved gt 0)"
    );
  });
});
