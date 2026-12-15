import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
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

  it("shows that the agency waits for the approval, without resubmitting", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "auth/login": {
          status: 403,
          body: { title: "Forbidden", detail: "The agency is pending approval" },
        },
      })
    );
    renderLogin();

    await fill("ana@sol.com", "secret12");

    expect((await screen.findByText("The agency is pending approval")).closest(".auth-alert")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Send new documents" })).not.toBeInTheDocument();
  });

  it("lets a rejected agency send new documents and wait again", async () => {
    const api = fakeApi({
      "auth/login": {
        status: 403,
        body: { title: "Forbidden", detail: "The agency was rejected: The license expired" },
      },
      AgencyDocument: { status: 201, body: { id: "d2", name: "license-2027.pdf", type: "License" } },
      "auth/agency/resubmit": {
        body: {
          agencyId: "a1",
          name: "Sol Travel",
          status: "Pending",
          registrationFee: 150,
          currency: "USD",
        },
      },
    });
    vi.stubGlobal("fetch", api);
    renderLogin();

    await fill("ana@sol.com", "secret12");
    expect(await screen.findByText("The agency was rejected: The license expired")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send new documents" }));

    const dialog = await screen.findByRole("dialog");
    // the credentials typed at the login
    expect(within(dialog).getByDisplayValue("ana@sol.com")).toBeInTheDocument();
    fireEvent.change(dialog.querySelector('.agency-documents-upload input[type="file"]')!, {
      target: { files: [new File(["%PDF"], "license-2027.pdf", { type: "application/pdf" })] },
    });
    expect(await within(dialog).findByText("license-2027.pdf")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Send for approval" }));

    expect(await screen.findByText("Sol Travel is pending approval")).toBeInTheDocument();
    const resubmit = api.mock.calls.find(([url]) => /auth\/agency\/resubmit$/.test(url.toString()));
    expect(JSON.parse((resubmit as unknown as [string, RequestInit])[1].body as string)).toEqual({
      email: "ana@sol.com",
      password: "secret12",
      documentIds: ["d2"],
    });
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("recognizes the rejection in Spanish too", async () => {
    const { isAgencyRejection } = await import("../../common/agency/rejection");
    expect(isAgencyRejection("La agencia fue rechazada: licencia vencida")).toBe(true);
    expect(isAgencyRejection("La agencia está pendiente de aprobación")).toBe(false);
    expect(isAgencyRejection("The account is disabled")).toBe(false);
  });
});
