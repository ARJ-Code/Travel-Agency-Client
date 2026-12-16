import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SettlementRequests from "./SettlementRequests";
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

describe("the settlement requests of the agencies", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows the agencies that asked to be settled and settles one", async () => {
    const api = fakeApi({
      adminAgency: {
        body: [{ id: "a2", name: "Sierra Travel", payoutAccount: "Verified", settlementRequestedAt: "2026-12-16T02:38:45Z" }],
      },
      "POST adminAgency/a2/settlements": { body: [payout] },
    });
    vi.stubGlobal("fetch", api);
    render(<SettlementRequests />);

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

  it("says when no agency asked to be settled", async () => {
    vi.stubGlobal("fetch", fakeApi({ adminAgency: { body: [] } }));
    render(<SettlementRequests />);

    expect(await screen.findByText("No agency asked to be settled")).toBeInTheDocument();
  });
});
