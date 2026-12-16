import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import ProfileRoute from "./ProfileRoute";
import { fakeApi } from "../test/api";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/profile/*" element={<ProfileRoute />} />
      </Routes>
    </MemoryRouter>
  );

describe("the account of a tourist", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("has its travelers in a route of their own, marked in the nav", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        Traveler: {
          body: [{ id: "r1", name: "Luis Gómez", identityDocument: "B456", nationalityCode: "CU" }],
          total: 1,
        },
      })
    );
    renderAt("/profile/travelers");

    expect(await screen.findByText("Luis Gómez")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Travelers/ })).toHaveClass("is-active");
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
  });

  it("goes to the payment methods from the nav", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "tourist/me/payment-methods": {
          body: [
            { id: "m1", type: "card", label: "Visa ···· 4242", isDefault: true, createdAt: "2026-01-01T00:00:00Z" },
          ],
        },
      })
    );
    renderAt("/profile/travelers");

    fireEvent.click(screen.getByRole("link", { name: /Payment methods/ }));

    expect(await screen.findByText("Visa ···· 4242")).toBeInTheDocument();
    expect(screen.queryByText("Luis Gómez")).not.toBeInTheDocument();
  });
});
