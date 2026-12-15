import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import Login from "./Login";
import { UserProvider } from "../../context/UserProvider";
import { fakeApi } from "../../test/api";

const renderLogin = (reason?: string) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/auth/login", state: reason ? { reason } : null }]}>
      <UserProvider>
        <Login />
      </UserProvider>
    </MemoryRouter>
  );

const fill = async (email: string, password: string) => {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
};

describe("login", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("shows the message of the API when the credentials are wrong", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "auth/login": {
          status: 400,
          body: { title: "Bad Request", detail: "Incorrect email or password" },
        },
      })
    );
    renderLogin();

    await fill("ana@mail.com", "secret12");

    expect(
      await screen.findByText("Incorrect email or password")
    ).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("keeps the token of the session the API answers", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "auth/login": {
          body: { id: "u1", name: "Ana", token: "jwt", role: "Tourist" },
        },
      })
    );
    renderLogin();

    await fill("ana@mail.com", "secret12");

    await vi.waitFor(() => expect(localStorage.getItem("token")).toBe("jwt"));
  });

  it("shows why a disabled account cannot log in", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "auth/login": {
          status: 403,
          body: { title: "Forbidden", detail: "The account is disabled" },
        },
      })
    );
    renderLogin();

    await fill("ana@mail.com", "secret12");

    // in the form, not in a toast that goes away
    expect((await screen.findByText("The account is disabled")).closest(".auth-alert")).not.toBeNull();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("shows why the session was closed", () => {
    renderLogin("The agency is disabled");

    expect(screen.getByText("The agency is disabled").closest(".auth-alert")).not.toBeNull();
  });

  it("logs in the users of an agency pending approval", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "auth/login": {
          body: {
            id: "u1",
            name: "Ana",
            token: "jwt",
            role: "AdminAgency",
            agencyId: "a1",
            agencyName: "Sol Travel",
            faxNumber: null,
            agencyStatus: "Pending",
            rejectionReason: null,
          },
        },
      })
    );
    renderLogin();

    await fill("ana@sol.com", "secret12");

    await vi.waitFor(() => expect(localStorage.getItem("token")).toBe("jwt"));
  });
});
