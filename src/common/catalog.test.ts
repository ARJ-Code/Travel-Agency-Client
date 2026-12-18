import { describe, expect, it } from "vitest";
import { dateParam, searchParamsFilters } from "./catalog";

describe("the filters of the url", () => {
  it("reads ISO dates and the milliseconds of older links", () => {
    const iso = new URLSearchParams("start=2027-01-15T10:30:00.000Z");
    const ms = new URLSearchParams(`start=${Date.UTC(2027, 0, 15, 10, 30)}`);

    expect(dateParam(iso, "start")?.toISOString()).toBe("2027-01-15T10:30:00.000Z");
    expect(dateParam(ms, "start")?.toISOString()).toBe("2027-01-15T10:30:00.000Z");
    expect(dateParam(new URLSearchParams("start=nonsense"), "start")).toBeUndefined();
    expect(dateParam(new URLSearchParams(), "start")).toBeUndefined();
  });

  it("filters offers between two instants, and the ones without dates", () => {
    const params = new URLSearchParams(
      "start=2027-01-15T00:00:00.000Z&end=2027-01-20T00:00:00.000Z"
    );

    expect(searchParamsFilters(params, { dates: true })).toEqual([
      {
        or: [
          {
            and: [
              { startDate: { ge: new Date("2027-01-15T00:00:00.000Z") } },
              { endDate: { le: new Date("2027-01-20T00:00:00.000Z") } },
            ],
          },
          { startDate: { eq: null } },
        ],
      },
    ]);
  });
});
