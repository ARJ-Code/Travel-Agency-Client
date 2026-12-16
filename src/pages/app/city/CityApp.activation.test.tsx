import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CityApp from "./CityApp";
import { fakeApi } from "../../../test/api";

const image = { id: "i", name: "havana", url: "havana.jpg" };

describe("the activation of the cities in the admin panel", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    localStorage.setItem("token", "jwt");
    api = fakeApi({
      City: {
        body: [{ id: "c1", name: "Havana", countryCode: "CU", image, isActive: true }],
        total: 1,
      },
      "City/c1/activation": { status: 204 },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("reads with the token and asks for the state of every city", async () => {
    render(<CityApp />);
    await screen.findByText("Havana");

    expect(api).toHaveBeenCalledWith(
      expect.stringMatching(/\$select=id,name,countryCode,isActive/),
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: "Bearer jwt" }) })
    );
  });

  it("deactivates a city from its switch", async () => {
    render(<CityApp />);
    await screen.findByText("Havana");

    fireEvent.click(screen.getByRole("switch", { name: "Active: City Havana" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/City\/c1\/activation$/i),
        expect.objectContaining({ method: "PATCH", body: JSON.stringify({ isActive: false }) })
      )
    );
  });
});
