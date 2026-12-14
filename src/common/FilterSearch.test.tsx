import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import FilterSearch from "./FilterSearch";

let search = "";
const Location = () => {
  search = useLocation().search;
  return null;
};

describe("FilterSearch", () => {
  it("keeps the price range of a link", () => {
    render(
      <MemoryRouter initialEntries={["/package?minPrice=100&maxPrice=500"]}>
        <FilterSearch filters={[]} loading={false} packageOrOffer />
        <Location />
      </MemoryRouter>
    );

    expect(search).toContain("minPrice=100");
    expect(search).toContain("maxPrice=500");
  });
});
