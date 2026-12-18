import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import DocumentsAgency from "./DocumentsAgency";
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

const uploadFile = (name: string) =>
  fireEvent.change(document.querySelector('.agency-documents-upload input[type="file"]')!, {
    target: { files: [new File(["%PDF"], name, { type: "application/pdf" })] },
  });

const renderAs = (role: Roles) => {
  const user: User = { id: "u", name: "Luis", token: "jwt", role };
  return render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <DocumentsAgency />
    </UserContext.Provider>
  );
};

describe("the documents of the agency in its panel", () => {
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

  it("lists the documents sent for the approval", async () => {
    renderAs(Roles.ManagerAgency);

    expect(await screen.findByRole("link", { name: "tax.pdf" })).toHaveAttribute(
      "href",
      "https://files/tax.pdf"
    );
  });

  it("adds documents to an agency pending approval", async () => {
    api = fakeApi({
      "Agency/me": { body: { ...profile, status: "Pending" } },
      "POST AgencyDocument": {
        status: 201,
        body: { id: "d2", name: "license.pdf", type: "License" },
      },
      "Agency/me/documents": { status: 204 },
    });
    vi.stubGlobal("fetch", api);
    renderAs(Roles.AdminAgency);

    expect(await screen.findByText(/Upload more documents for the review/)).toBeInTheDocument();
    uploadFile("license.pdf");

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Agency\/me\/documents$/),
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ documentIds: ["d2"] }),
        })
      )
    );
    // the list is read again
    await vi.waitFor(() =>
      expect(
        api.mock.calls.filter(
          ([url, init]) => /\/AgencyDocument\?/.test(url.toString()) && !init?.method?.match(/POST/)
        ).length
      ).toBe(2)
    );
  });

  it("does not add documents once the agency is approved", async () => {
    renderAs(Roles.AdminAgency);

    expect(await screen.findByRole("link", { name: "tax.pdf" })).toBeInTheDocument();
    expect(screen.queryByText(/Upload more documents for the review/)).not.toBeInTheDocument();
  });
});
