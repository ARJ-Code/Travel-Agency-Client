import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import AgencyRoute from "./AgencyRouter";
import { fakeApi } from "../test/api";
import { UserContext } from "../context/UserContext";
import { Roles, UserAgencyContext } from "../types/auth";

const renderAt = (path: string, role: Roles) => {
  const user: UserAgencyContext = {
    id: "u1",
    name: "Ana",
    token: "jwt",
    role,
    agencyId: "a1",
    agencyName: "Sol Travel",
    faxNumber: null,
    agencyStatus: "Approved",
    rejectionReason: null,
  };
  return render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/agency/*" element={<AgencyRoute />} />
          <Route path="/auth/login" element={<p>Login page</p>} />
        </Routes>
      </MemoryRouter>
    </UserContext.Provider>
  );
};

describe("the agency panel in sections", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends the old route of the reserves to the counter ones, with the nav of the section", async () => {
    vi.stubGlobal("fetch", fakeApi({ reserveTicket: { body: [], total: 0 } }));
    renderAt("/agency/reserve", Roles.EmployeeAgency);

    expect(await screen.findByRole("heading", { level: 1, name: "Tickets sold" })).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Reserves" });
    expect(screen.getByRole("link", { name: /At the counter/ })).toHaveClass("is-active");
    expect(nav).toContainElement(screen.getByRole("link", { name: /Online/ }));
  });

  it("shows the payment methods in Finance only to the admin", async () => {
    vi.stubGlobal("fetch", fakeApi({ Settlement: { body: [], total: 0 } }));
    renderAt("/agency/finance/settlements", Roles.ManagerAgency);

    expect(await screen.findByRole("heading", { level: 1, name: "Settlements" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Movements/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Payment methods/ })).not.toBeInTheDocument();
  });

  it("keeps the employees out of Finance", () => {
    vi.stubGlobal("fetch", fakeApi({}));
    renderAt("/agency/finance/balance", Roles.EmployeeAgency);

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });
});
