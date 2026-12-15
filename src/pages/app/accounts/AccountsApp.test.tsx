import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AccountsApp from "./AccountsApp";
import { fakeApi } from "../../../test/api";
import { UserContext } from "../../../context/UserContext";
import { Roles, User } from "../../../types/auth";

const account = (id: string, name: string, role: Roles, agencyName: string | null = null) => ({
  id,
  name,
  email: `${id}@mail.com`,
  role,
  isActive: true,
  createdAt: "2026-12-01T10:00:00Z",
  agencyId: agencyName ? "a1" : null,
  agencyName,
  identityName: role === Roles.Tourist ? `${name} Pérez` : null,
  identityDocument: role === Roles.Tourist ? "A123" : null,
  identityNationality: role === Roles.Tourist ? "Cuban" : null,
});

const renderAs = (user: User) =>
  render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <AccountsApp />
    </UserContext.Provider>
  );

describe("the users of the platform in the admin panel", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({
      AdminUser: {
        body: [
          account("u1", "Ana", Roles.Tourist),
          account("u2", "Luis", Roles.AdminAgency, "Sol Travel"),
          account("u3", "Eva", Roles.EmployeeApp),
        ],
        total: 3,
      },
      "AdminUser/u1/activation": { status: 204 },
      "AdminUser/u1": { body: account("u1", "Ana María", Roles.Tourist) },
      "AdminUser/u1/password": { status: 204 },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  const employee = { id: "u3", name: "Eva", token: "jwt", role: Roles.EmployeeApp };

  it("lists every user, newest first, with their agency", async () => {
    renderAs(employee);

    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(screen.getByText("Sol Travel")).toBeInTheDocument();
    expect(screen.getByText("Agency admin")).toBeInTheDocument();
    expect(decodeURIComponent(api.mock.calls[0][0].toString())).toMatch(/\$orderby=createdAt desc/);
  });

  it("deactivates a tourist", async () => {
    renderAs(employee);
    await screen.findByText("Ana");

    fireEvent.click(screen.getByRole("switch", { name: "Active: Ana" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminUser\/u1\/activation$/i),
        expect.objectContaining({ method: "PATCH", body: JSON.stringify({ isActive: false }) })
      )
    );
  });

  it("does not let an employee of the app switch themselves nor other users of the app", async () => {
    renderAs(employee);
    await screen.findByText("Ana");

    expect(screen.getByRole("switch", { name: "Active: Eva" })).toBeDisabled();
    expect(screen.getByRole("switch", { name: "Active: Luis" })).toBeEnabled();
  });

  it("lets the admin of the app switch its employees", async () => {
    renderAs({ id: "admin", name: "Admin", token: "jwt", role: Roles.AdminApp });
    await screen.findByText("Ana");

    expect(screen.getByRole("switch", { name: "Active: Eva" })).toBeEnabled();
  });

  it("edits a tourist with their identity", async () => {
    renderAs(employee);
    await screen.findByText("Ana");

    fireEvent.click(screen.getByRole("button", { name: "Edit Ana" }));
    expect(await screen.findByDisplayValue("Ana Pérez")).toBeInTheDocument();
    fireEvent.change(screen.getByDisplayValue("Ana"), { target: { value: "Ana María" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminUser\/u1$/i),
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({
            name: "Ana María",
            email: "u1@mail.com",
            userIdentity: { name: "Ana Pérez", identityDocument: "A123", nationality: "Cuban" },
          }),
        })
      )
    );
  });

  it("sets the password of a user", async () => {
    renderAs(employee);
    await screen.findByText("Ana");

    fireEvent.click(screen.getByRole("button", { name: "Set the password of Ana" }));
    const [password, confirm] = await screen.findAllByLabelText(/password/i, { selector: "input" });
    fireEvent.change(password, { target: { value: "new-password" } });
    fireEvent.change(confirm, { target: { value: "new-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/AdminUser\/u1\/password$/i),
        expect.objectContaining({ method: "POST", body: JSON.stringify({ password: "new-password" }) })
      )
    );
  });

  it("does not let an employee of the app edit the users of the app", async () => {
    renderAs(employee);
    await screen.findByText("Ana");

    expect(screen.queryByRole("button", { name: "Edit Eva" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Luis" })).toBeInTheDocument();
  });
});
