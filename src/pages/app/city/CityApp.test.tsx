import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CityApp from "./CityApp";
import { fakeApi } from "../../../test/api";

const image = { id: "i", name: "havana", url: "havana.jpg" };

describe("the cities of the admin panel", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({
      City: {
        body: [{ id: "c1", name: "Havana", countryCode: "CU", image }],
        total: 31,
      },
      "City/c1": { status: 204 },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lists a page of cities with the total of every page", async () => {
    render(<CityApp />);

    expect(await screen.findByText("Havana")).toBeInTheDocument();
    expect(screen.getByText("31 items")).toBeInTheDocument();
  });

  it("asks before deleting, then deletes", async () => {
    render(<CityApp />);
    await screen.findByText("Havana");

    fireEvent.click(screen.getByRole("button", { name: /Delete City/ }));
    expect(api).not.toHaveBeenCalledWith(
      expect.stringMatching(/\/city\/c1$/i),
      expect.anything()
    );

    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/city\/c1$/i),
        expect.objectContaining({ method: "DELETE" })
      )
    );
  });
});
