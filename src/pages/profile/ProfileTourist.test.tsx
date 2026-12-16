import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ProfileTourist from "./ProfileTourist";
import { fakeApi } from "../../test/api";
import { UserContext } from "../../context/UserContext";
import { Roles } from "../../types/auth";

const identity = { id: "i1", name: "Ana Pérez", identityDocument: "A123", nationalityCode: "CU" };
const tourist = { id: "t1", name: "Ana", token: "jwt", role: Roles.Tourist, userIdentity: identity };

describe("the profile of a tourist", () => {
  let api: ReturnType<typeof fakeApi>;
  const login = vi.fn();

  beforeEach(() => {
    api = fakeApi({
      "Tourist/me": {
        body: { id: "t1", name: "Ana", email: "ana@mail.com", userIdentity: identity, token: "new-jwt" },
      },
    });
    vi.stubGlobal("fetch", api);
    login.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  const renderPage = () =>
    render(
      <UserContext.Provider value={{ user: tourist, login, logout: () => {} }}>
        <ProfileTourist />
      </UserContext.Provider>
    );

  it("shows the data of the tourist, without their travelers nor cards", async () => {
    renderPage();

    expect(await screen.findByDisplayValue("ana@mail.com")).toBeInTheDocument();
    expect(screen.getByDisplayValue("A123")).toBeInTheDocument();
    expect(api).not.toHaveBeenCalledWith(expect.stringMatching(/Traveler/), expect.anything());
    expect(api).not.toHaveBeenCalledWith(
      expect.stringMatching(/payment-methods/),
      expect.anything()
    );
  });

  it("asks for the password for a new email and keeps the session with the new token", async () => {
    renderPage();
    const email = await screen.findByDisplayValue("ana@mail.com");

    fireEvent.change(email, { target: { value: "ana@new.com" } });
    const password = await screen.findByLabelText("Current password");
    fireEvent.change(password, { target: { value: "password" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/tourist\/me$/i),
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({
            name: "Ana",
            email: "ana@new.com",
            userIdentity: { name: "Ana Pérez", identityDocument: "A123", nationalityCode: "CU" },
            currentPassword: "password",
          }),
        })
      )
    );
    await vi.waitFor(() =>
      expect(login).toHaveBeenCalledWith(expect.objectContaining({ token: "new-jwt" }))
    );
  });

  it("does not ask for the password when the email stays", async () => {
    renderPage();
    await screen.findByDisplayValue("ana@mail.com");

    expect(screen.queryByLabelText("Current password")).not.toBeInTheDocument();
  });
});
