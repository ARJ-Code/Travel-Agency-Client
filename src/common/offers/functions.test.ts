import { describe, expect, it } from "vitest";
import { offerAvailability, offerDateLabels, onSaleFilter } from "./functions";
import {
  availablePackageFilter,
  getPackageAvailability,
  packageDates,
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

    expect(packageDates(p)).toEqual({
      startDate: "2027-01-31T20:00:00+00:00",
      endDate: "2027-02-05T14:00:00+00:00",
      saleUntil: null,
    });
  });

  it("gives a package of offers without dates the first end of their sale", () => {
    const p = pack({
      hotelOffers: [
        offer({ startDate: null, endDate: null, saleUntil: "2027-06-01T00:00:00+00:00" }) as HotelOfferType,
        offer({ startDate: null, endDate: null, saleUntil: null }) as HotelOfferType,
      ],
    });

    expect(packageDates(p)).toEqual({
      startDate: null,
      endDate: null,
      saleUntil: "2027-06-01T00:00:00+00:00",
    });
  });

  it("writes the dates of an offer, or how long it is sold", () => {
    const format = "YYYY-MM-DD";

    expect(
      offerDateLabels(
        { startDate: "2027-01-10T10:00:00Z", endDate: "2027-01-15T10:00:00Z", saleUntil: null },
        format
      )
    ).toEqual({ start: "2027-01-10", end: "2027-01-15" });
    expect(
      offerDateLabels({ startDate: null, endDate: null, saleUntil: "2027-06-01T10:00:00Z" }, format)
    ).toEqual({ start: "Any day", end: "On sale until 2027-06-01" });
    expect(offerDateLabels({ startDate: null, endDate: null, saleUntil: null }, format)).toEqual({
      start: "Any day",
      end: "Always on sale",
    });
  });

  it("keeps on sale the offers that have not started and the ones without dates", () => {
    const filter = JSON.stringify(onSaleFilter());

    expect(filter).toContain('"startDate":{"ge"');
    expect(filter).toContain('"startDate":{"eq":null}');
    expect(filter).toContain('"saleUntil":{"eq":null}');
    expect(filter).toContain('"saleUntil":{"ge"');
  });

  it("asks the server for packages whose offers all have places", () => {
    expect(availablePackageFilter).toBe(
      "hotelOffers/all(o: o/availability sub o/reserved gt 0) and " +
        "excursionOffers/all(o: o/availability sub o/reserved gt 0) and " +
        "flightOffers/all(o: o/availability sub o/reserved gt 0)"
    );
  });
});
