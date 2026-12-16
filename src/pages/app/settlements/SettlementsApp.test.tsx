import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import SettlementsApp from "./SettlementsApp";
import { fakeApi } from "../../../test/api";

const payout = {
  id: "s1",
  agencyId: "a1",
  amount: 900,
  currency: "USD",
  status: "PayoutPending",
  until: "2026-11-30T00:00:00Z",
  dueAt: null,
  paidAt: null,
  transferReference: null,
  payoutAccountNumber: null,
  createdAt: "2026-12-01T00:00:00Z",
};

describe("the settlements of the platform", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("records the transfer of a payout to the account of the agency", async () => {
    const api = fakeApi({
      Settlement: { body: [payout], total: 1 },
      adminAgency: { body: [{ id: "a1", name: "Sol Travel" }] },
      "adminAgency/a1/payout-account": {
        body: {
          holder: "Sol Travel S.A.",
          bank: "Banco Metropolitano",
          accountNumber: "0123456789",
          currency: "USD",
          verified: true,
          updatedAt: "2026-11-01T00:00:00Z",
        },
      },
      "POST Settlement/s1/paid": { body: { ...payout, status: "Paid" } },
    });
    vi.stubGlobal("fetch", api);
    render(<SettlementsApp />);

    expect(await screen.findByText("Sol Travel")).toBeInTheDocument();
    expect(screen.getByText("To be paid to the agency")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mark paid the payout of $900.00" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText("0123456789")).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText(/Reference of the transfer/), {
      target: { value: "TRX-42" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Mark paid" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/Settlement\/s1\/paid$/),
        expect.objectContaining({ method: "POST", body: JSON.stringify({ reference: "TRX-42" }) })
      )
    );
    const lookup = decodeURIComponent(
      api.mock.calls.map(([u]) => u.toString()).find((u) => u.includes("/adminAgency?") && decodeURIComponent(u).includes(" in "))!
    );
    expect(lookup).toContain("id in (a1)");
  });

  it("shows the agencies that asked to be settled and settles one", async () => {
    const api = fakeApi({
      Settlement: { body: [], total: 0 },
      adminAgency: {
        body: [{ id: "a2", name: "Sierra Travel", payoutAccount: "Verified", settlementRequestedAt: "2026-12-16T02:38:45Z" }],
      },
      "POST adminAgency/a2/settlements": { body: [payout] },
    });
    vi.stubGlobal("fetch", api);
    render(<SettlementsApp />);

    expect(await screen.findByText("1 agency asked to be settled")).toBeInTheDocument();
    expect(screen.getByText("Sierra Travel")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Settle.*Sierra Travel/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Settle now" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/adminAgency\/a2\/settlements$/i),
        expect.objectContaining({ method: "POST" })
      )
    );
  });
});
