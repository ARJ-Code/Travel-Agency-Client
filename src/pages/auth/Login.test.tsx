import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import Login from "./Login";
import { UserProvider } from "../../context/UserProvider";
import { fakeApi } from "../../test/api";

const renderLogin = () =>
  render(
    <MemoryRouter>
      <UserProvider>
        <Login />
      </UserProvider>
    </MemoryRouter>
  );

const fill = async (email: string, password: string) => {
  fireEvent.change(screen.getByPlaceholderText("Introduce your email"), { target: { value: email } });
  fireEvent.change(screen.getByPlaceholderText("Introduce your password"), { target: { value: password } });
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
});
