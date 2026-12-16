import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import TouristRegister from "./TouristRegister";
import { UserProvider } from "../../context/UserProvider";
import { fakeApi } from "../../test/api";
import { chooseCountry } from "../../test/countries";

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("the register of a tourist", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends the identity nested and shows the API errors on their fields", async () => {
    const api = fakeApi({
      "auth/register/tourist": {
        status: 400,
        body: {
          title: "Bad Request",
          detail: "'Identity Document' must not be empty.",
          errors: {
            "userIdentity.identityDocument": ["The document is not valid"],
          },
        },
      },
    });
    vi.stubGlobal("fetch", api);

    render(
      <MemoryRouter>
        <UserProvider>
          <TouristRegister />
        </UserProvider>
      </MemoryRouter>
    );

    type("Full name", "Ana García");
    type("Email", "ana@mail.com");
    type("Password", "secret12");
    type("Repeat the password", "secret12");
    type("Identity document or passport", "x");
    await chooseCountry("Nationality", "Cuba");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("The document is not valid")
    ).toBeInTheDocument();

    const [, init] = api.mock.calls.find(([url]) => /register\/tourist/.test(url.toString())) as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toMatchObject({
      name: "Ana García",
      userIdentity: {
        name: "Ana García",
        identityDocument: "x",
        nationalityCode: "CU",
      },
    });
  });
});
