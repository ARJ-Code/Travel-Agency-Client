import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import DashboardApp from "./DashboardApp";
import { fakeApi } from "../../../test/api";

const sales = {
  reserves: 3, counterReserves: 1, onlineReserves: 2, people: 4, sales: 500, refunds: 0, revenue: 500,
  counterRevenue: 100, onlineRevenue: 400, commission: 43, netRevenue: 457, averageTicket: 166.67,
};

describe("the dashboard of the app", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({
      "dashboard/app/summary": {
        body: {
          currency: "USD",
          agencies: [
            { state: "Pending", count: 2 },
            { state: "Active", count: 5 },
          ],
          users: [{ role: "Tourist", active: 9, inactive: 1 }],
          newAgencies: 2, newTourists: 7, activeOffers: 12, activePackages: 3,
          sales, previousSales: sales,
          platformRevenue: { commission: 43, fees: 100, total: 143 },
        },
      },
      "dashboard/app/pending": {
        body: {
          approvals: 2,
          oldestApprovals: [{ id: "a1", name: "Sol Tours", legalName: "Sol S.A.", createdAt: "2026-12-01T00:00:00Z", documentCount: 3 }],
          feePending: 1, payoutAccountsToVerify: 0, settlementRequests: 0, payoutsPending: 0, chargesOverdue: 0,
        },
      },
      "dashboard/app/agencies": {
        body: { currency: "USD", items: [{ id: "a2", name: "Caribe Travel", state: "Active", reserves: 3, people: 4, revenue: 500, commission: 43 }] },
      },
      "dashboard/app/fees": {
        body: { collected: 1, collectedAmount: 100, pending: 1, pendingAmount: 100, currentFee: 100, currency: "USD" },
      },
      "dashboard/app/activity": {
        body: { interval: "day", timeZone: "UTC", currency: "USD", points: [] },
      },
      "dashboard/app/catalog": { body: { hotels: [{ id: "h1", name: "Hotel Nacional", activeOffers: 4 }], excursions: [], flights: [] } },
    });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows the platform, what needs an action and the agencies that sell the most", async () => {
    render(
      <MemoryRouter>
        <DashboardApp />
      </MemoryRouter>
    );

    expect(await screen.findByText("$143.00")).toBeInTheDocument();
    expect(screen.getByText("Pending approval: 2")).toBeInTheDocument();
    expect(await screen.findByText("Sol Tours")).toBeInTheDocument();
    expect(screen.getByText("2 approvals")).toBeInTheDocument();
    expect(await screen.findByText("Caribe Travel")).toBeInTheDocument();
    expect(await screen.findByText("Hotel Nacional")).toBeInTheDocument();
    expect(screen.getByText("Sol Tours").closest("a")).toHaveAttribute("href", "/app/accounts/agencies");
  });
});
