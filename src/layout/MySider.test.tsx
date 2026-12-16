import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import MySider from "./MySider";
import { UserContext } from "../context/UserContext";
import { Roles, User, UserAgencyContext } from "../types/auth";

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
        <MySider collapsed={false} />
      </MemoryRouter>
    </UserContext.Provider>
  );
};

describe("the menu of the agency panel", () => {
  it("folds its sections and opens the one of the current page", async () => {
    renderAt("/agency/finance/balance", Roles.ManagerAgency);

    for (const section of ["Sales", "Reserves", "Catalog", "Finance", "Agency"])
      expect(screen.getByText(section)).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Settlements/ })).toBeVisible();
    expect(screen.queryByRole("menuitem", { name: /Hotels/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Catalog"));
    expect(await screen.findByRole("menuitem", { name: /Hotels/ })).toBeInTheDocument();
  });

  it("shows an employee only what it can use", () => {
    renderAt("/agency/sales/tickets", Roles.EmployeeAgency);

    expect(screen.queryByText("Catalog")).not.toBeInTheDocument();
    expect(screen.queryByText("Finance")).not.toBeInTheDocument();
    expect(screen.getByText("Agency")).toBeInTheDocument();
  });
});

describe("the menu of the admin panel", () => {
  const renderAdmin = (path: string, role: Roles) => {
    const user: User = { id: "u1", name: "Eva", token: "jwt", role };
    return render(
      <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
        <MemoryRouter initialEntries={[path]}>
          <MySider collapsed={false} />
        </MemoryRouter>
      </UserContext.Provider>
    );
  };

  it("folds its sections and opens the one of the current page", async () => {
    renderAdmin("/app/finance/requests", Roles.AdminApp);

    for (const section of ["Services", "Catalog", "Accounts", "Finance"])
      expect(screen.getByText(section)).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Requests/ })).toBeVisible();
    expect(screen.queryByRole("menuitem", { name: /Employees/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Accounts"));
    expect(await screen.findByRole("menuitem", { name: /Employees/ })).toBeInTheDocument();
  });
});
