import { describe, expect, it } from "vitest";
import { offerAvailability } from "./functions";
import {
  availablePackageFilter,
  endDate,
  getPackageAvailability,
  startDate,
} from "../packages/functions";
import { offer, pack } from "../../test/builders";
import { FlightOfferType, HotelOfferType } from "../../types/offers";

describe("availability and dates", () => {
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


  it("gives a package the dates of its first and last offers", () => {
    const p = pack({
      hotelOffers: [
        offer({ startDate: "2027-02-01T00:00:00+00:00", endDate: "2027-02-05T00:00:00+00:00" }) as HotelOfferType,
      ],
      flightOffers: [
        offer({ startDate: "2027-01-31T20:00:00+00:00", endDate: "2027-02-01T02:00:00+00:00" }) as FlightOfferType,
        offer({ startDate: "2027-02-05T08:00:00+00:00", endDate: "2027-02-05T14:00:00+00:00" }) as FlightOfferType,
      ],
    });

    expect(startDate(p)).toBe("2027-01-31T20:00:00+00:00");
    expect(endDate(p)).toBe("2027-02-05T14:00:00+00:00");
  });

  it("asks the server for packages whose offers all have places", () => {
    expect(availablePackageFilter).toBe(
      "hotelOffers/all(o: o/availability sub o/reserved gt 0) and " +
        "excursionOffers/all(o: o/availability sub o/reserved gt 0) and " +
        "flightOffers/all(o: o/availability sub o/reserved gt 0)"
    );
  });
});
