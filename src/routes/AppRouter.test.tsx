import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import AppRoute from "./AppRouter";
import { fakeApi } from "../test/api";
import { UserContext } from "../context/UserContext";
import { Roles, User } from "../types/auth";

const renderAt = (path: string, role: Roles) => {
  const user: User = { id: "u1", name: "Eva", token: "jwt", role };
  return render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/app/*" element={<AppRoute />} />
          <Route path="/auth/login" element={<p>Login page</p>} />
        </Routes>
      </MemoryRouter>
    </UserContext.Provider>
  );
};

describe("the admin panel in sections", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends the old route of the settings to the registration fee, with the nav of Finance", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "Settings/agency-fee": { body: { amount: 150, currency: "USD", from: "2026-12-01T00:00:00Z" } },
        "Settings/agency-fee/history": { body: [], total: 0 },
      })
    );
    renderAt("/app/settings", Roles.EmployeeApp);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Registration fee of agencies" })
    ).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Finance" });
    expect(nav).toContainElement(screen.getByRole("link", { name: /Commissions/ }));
    expect(screen.getByRole("link", { name: /Registration fee/ })).toHaveClass("is-active");
  });

  it("shows the employees only to the admin of the app", () => {
    vi.stubGlobal("fetch", fakeApi({}));
    renderAt("/app/accounts/employees", Roles.EmployeeApp);

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });
});
