import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import AgencyRegister from "./AgencyRegister";
import { UserProvider } from "../../context/UserProvider";
import { fakeApi } from "../../test/api";
import { chooseCountry } from "../../test/countries";

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const renderRegister = () =>
  render(
    <MemoryRouter initialEntries={["/auth/register/agency"]}>
      <UserProvider>
        <Routes>
          <Route path="/auth/register/agency" element={<AgencyRegister />} />
          <Route path="/agency/settings/profile" element={<p>The agency panel</p>} />
        </Routes>
      </UserProvider>
    </MemoryRouter>
  );

const fillProfile = () => {
  type("Name of the agency", "Sol Travel");
  type("Legal name", "Sol Travel S.A.");
  type("Tax id", "TX-123");
  type("Address", "23 and L, Havana");
  type("Phone", "+53 7 832 7000");
  type("Contact email", "info@sol.com");
  type("Website", "https://sol.com");
  type("Your name", "Ana García");
  type("Email", "ana@sol.com");
  type("Password", "secret12");
  type("Repeat the password", "secret12");
};

const uploadFile = (name: string, container: ParentNode = document) =>
  fireEvent.change(container.querySelector('.agency-documents-upload input[type="file"]')!, {
    target: { files: [new File(["%PDF"], name, { type: "application/pdf" })] },
  });

describe("the registration of an agency", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("shows the registration fee before submitting", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "Settings/agency-fee": {
          body: { amount: 150, currency: "USD", from: "2026-12-01T00:00:00Z" },
        },
      })
    );
    renderRegister();

    expect(await screen.findByText("Registration fee: $150.00")).toBeInTheDocument();
  });

  it("uploads the documents, sends the profile and logs the admin in to the agency panel", async () => {
    const api = fakeApi({
      "Settings/agency-fee": { body: { amount: 150, currency: "USD", from: "2026-12-01T00:00:00Z" } },
      AgencyDocument: { status: 201, body: { id: "d1", name: "license.pdf", type: "License" } },
      "auth/register/agency": {
        status: 201,
        body: {
          id: "u1",
          name: "Ana García",
          token: "jwt",
          role: "AdminAgency",
          agencyId: "a1",
          agencyName: "Sol Travel",
          faxNumber: null,
          agencyStatus: "Pending",
          rejectionReason: null,
        },
      },
    });
    vi.stubGlobal("fetch", api);
    renderRegister();

    fillProfile();
    await chooseCountry("Country", "Cuba");
    uploadFile("license.pdf");
    expect(await screen.findByText("license.pdf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Register the agency" }));

    expect(await screen.findByText("The agency panel")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("jwt");

    const upload = api.mock.calls.find(([url]) => /\/AgencyDocument$/.test(url.toString()));
    const form = (upload as unknown as [string, RequestInit])[1].body as FormData;
    expect(form.get("type")).toBe("License");
    expect((form.get("file") as File).name).toBe("license.pdf");

    const register = api.mock.calls.find(([url]) => /register\/agency$/.test(url.toString()));
    expect(JSON.parse((register as unknown as [string, RequestInit])[1].body as string)).toEqual({
      email: "ana@sol.com",
      password: "secret12",
      name: "Ana García",
      nameAgency: "Sol Travel",
      legalName: "Sol Travel S.A.",
      taxId: "TX-123",
      countryCode: "CU",
      address: "23 and L, Havana",
      phone: "+53 7 832 7000",
      contactEmail: "info@sol.com",
      website: "https://sol.com",
      documentIds: ["d1"],
    });
  });

  it("does not upload files the API does not take", async () => {
    const api = fakeApi({});
    vi.stubGlobal("fetch", api);
    renderRegister();

    uploadFile("notes.txt");

    expect(await screen.findByText("Only PDF, JPG and PNG files")).toBeInTheDocument();
    expect(api.mock.calls.some(([url]) => /AgencyDocument/.test(url.toString()))).toBe(false);
  });

  it("checks the phone and the website before sending", async () => {
    const api = fakeApi({});
    vi.stubGlobal("fetch", api);
    renderRegister();

    fillProfile();
    await chooseCountry("Country", "Cuba");
    type("Phone", "call me");
    type("Website", "sol.com");
    fireEvent.click(screen.getByRole("button", { name: "Register the agency" }));

    expect(
      await screen.findByText(/^Digits, spaces, parentheses and dashes/)
    ).toBeInTheDocument();
    expect((await screen.findAllByText("A full address that starts with http:// or https://")).length).toBeGreaterThan(0);
    expect(api.mock.calls.some(([url]) => /register\/agency/.test(url.toString()))).toBe(false);
  });
});
