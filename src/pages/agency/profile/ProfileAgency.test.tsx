import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ProfileAgency from "./ProfileAgency";
import { fakeApi } from "../../../test/api";
import { UserContext } from "../../../context/UserContext";
import { Roles, User } from "../../../types/auth";

const profile = {
  id: "a1",
  name: "Sol Travel",
  legalName: "Sol Travel S.A.",
  taxId: "TX-123",
  countryCode: "CU",
  address: "23 and L, Havana",
  phone: "+53 7 832 7000",
  contactEmail: "info@sol.com",
  website: null,
  description: null,
  faxNumber: 78327000,
  logoId: null,
  logoUrl: null,
  status: "Approved",
  isActive: true,
  registrationFee: 150,
  currency: "USD",
  createdAt: "2026-12-01T10:00:00Z",
};

const renderAs = (role: Roles) => {
  const user: User = { id: "u", name: "Luis", token: "jwt", role };
  return render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <ProfileAgency />
    </UserContext.Provider>
  );
};

describe("the profile of the agency in its panel", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({
      "Agency/me": { body: profile },
      AgencyDocument: {
        body: [
          {
            id: "d1",
            agencyId: "a1",
            type: "TaxCertificate",
            name: "tax.pdf",
            url: "https://files/tax.pdf",
            createdAt: "2026-12-01T10:00:00Z",
          },
        ],
      },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lets a manager edit how to contact the agency, not its identity", async () => {
    renderAs(Roles.ManagerAgency);

    expect(await screen.findByDisplayValue("Sol Travel S.A.")).toBeDisabled();
    expect(screen.getByDisplayValue("TX-123")).toBeDisabled();
    expect(screen.getByText(/contact the platform to change them/)).toBeInTheDocument();
    // the documents are another page
    expect(screen.queryByRole("link", { name: "tax.pdf" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "+53 7 999 0000" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Agency\/me$/i),
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({
            address: "23 and L, Havana",
            phone: "+53 7 999 0000",
            contactEmail: "info@sol.com",
            faxNumber: 78327000,
          }),
        })
      )
    );
  });

  it("is read-only for the employees of the agency", async () => {
    renderAs(Roles.EmployeeAgency);

    expect(await screen.findByDisplayValue("+53 7 832 7000")).toBeDisabled();
    expect(screen.getByDisplayValue("info@sol.com")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    expect(
      screen.getByText("Only the admin and the managers of the agency change its profile.")
    ).toBeInTheDocument();
  });

  it("opens for an agency registered without a fee", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({ "Agency/me": { body: { ...profile, registrationFee: null, currency: null } } })
    );
    renderAs(Roles.AdminAgency);

    expect(await screen.findByText("Registration fee: —")).toBeInTheDocument();
  });
});
