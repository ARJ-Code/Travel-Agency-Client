import { describe, expect, it } from "vitest";
import { toMinorUnits } from "./minorUnits";

describe("amounts in the smallest unit of their currency", () => {
  it("multiplies by 100 the currencies with cents", () => {
    expect(toMinorUnits(12.5, "USD")).toBe(1250);
    expect(toMinorUnits(19.99, "eur")).toBe(1999);
    expect(toMinorUnits(0.1 + 0.2, "USD")).toBe(30);
  });

  it("keeps the zero-decimal currencies as they are", () => {
    expect(toMinorUnits(1200, "JPY")).toBe(1200);
    expect(toMinorUnits(5000, "krw")).toBe(5000);
  });
});
