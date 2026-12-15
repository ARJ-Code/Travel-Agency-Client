import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import HotelOfferAgency from "./HotelOffer";
import { fakeApi } from "../../../../test/api";
import { UserContext } from "../../../../context/UserContext";
import { Roles, UserAgencyContext } from "../../../../types/auth";
import { AgencyStatus } from "../../../../types/agency";

const renderAs = (agencyStatus: AgencyStatus) => {
  const user: UserAgencyContext = {
    id: "u1",
    name: "Ana",
    token: "jwt",
    role: Roles.AdminAgency,
    agencyId: "a1",
    agencyName: "Sol Travel",
    faxNumber: null,
    agencyStatus,
    rejectionReason: null,
  };
  return render(
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      <HotelOfferAgency />
    </UserContext.Provider>
  );
};

describe("the hotel offers of the agency panel", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("cannot create offers while the agency is pending approval", async () => {
    vi.stubGlobal("fetch", fakeApi({ HotelOffer: { body: [], total: 0 } }));
    renderAs("Pending");

    // not only while the table loads
    await vi.waitFor(() => expect(document.querySelector(".ant-spin-spinning")).toBeNull());
    expect(screen.getByRole("button", { name: /New hotel offer/ })).toBeDisabled();
  });

  it("creates offers once the agency is approved", async () => {
    vi.stubGlobal("fetch", fakeApi({ HotelOffer: { body: [], total: 0 } }));
    renderAs("Approved");

    await vi.waitFor(() =>
      expect(screen.getByRole("button", { name: /New hotel offer/ })).toBeEnabled()
    );
  });
});
