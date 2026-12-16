import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AgencyFeeApp from "./AgencyFeeApp";
import { fakeApi } from "../../../test/api";
import { UserContext } from "../../../context/UserContext";
import { Roles, User } from "../../../types/auth";

const renderAs = (role: Roles) => {
  const user: User = { id: "u", name: "Eva", token: "jwt", role };
  return render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <AgencyFeeApp />
    </UserContext.Provider>
  );
};

describe("the registration fee of agencies", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({
      "Settings/agency-fee": {
        body: { amount: 150, currency: "USD", from: "2026-12-01T00:00:00Z" },
      },
      "Settings/agency-fee/history": {
        body: [
          { id: "h2", amount: 150, currency: "USD", from: "2026-12-01T00:00:00Z", userId: "admin" },
          { id: "h1", amount: 100, currency: "USD", from: "2026-01-01T00:00:00Z", userId: "admin" },
        ],
        total: 2,
      },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows the current fee and its history, newest first", async () => {
    renderAs(Roles.EmployeeApp);

    expect((await screen.findAllByText("$150.00")).length).toBeGreaterThan(0);
    expect(await screen.findByText("$100.00")).toBeInTheDocument();
    const history = api.mock.calls
      .map(([input]) => decodeURIComponent(input.toString()))
      .find((url) => /agency-fee\/history/.test(url));
    expect(history).toMatch(/\$orderby=from desc/);
    expect(history).toMatch(/\$count=true/);
  });

  it("does not let an employee of the app change the fee", async () => {
    renderAs(Roles.EmployeeApp);
    await screen.findByText("$100.00");

    expect(screen.queryByRole("button", { name: "Save the fee" })).not.toBeInTheDocument();
  });

  it("changes the fee as the admin of the app", async () => {
    renderAs(Roles.AdminApp);
    await screen.findByDisplayValue("USD");

    fireEvent.change(screen.getByLabelText("Amount"), { target: { value: "199.99" } });
    fireEvent.change(screen.getByLabelText("Currency"), { target: { value: "eur" } });
    fireEvent.click(screen.getByRole("button", { name: "Save the fee" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Settings\/agency-fee$/i),
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({ amount: 199.99, currency: "EUR" }),
        })
      )
    );
  });
});
