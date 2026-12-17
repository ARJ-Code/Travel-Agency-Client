import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import DashboardAgency from "./DashboardAgency";
import { fakeApi } from "../../../test/api";

const sales = (revenue: number, reserves: number) => ({
  reserves,
  counterReserves: 1,
  onlineReserves: reserves - 1,
  people: reserves * 2,
  sales: revenue + 50,
  refunds: 50,
  revenue,
  counterRevenue: 50,
  onlineRevenue: revenue - 50,
  commission: 21.5,
  netRevenue: revenue - 21.5,
  averageTicket: revenue / reserves,
});

const routes = {
  "dashboard/agency/summary": {
    body: { from: "", to: "", currency: "USD", current: sales(250, 2), previous: sales(200, 2) },
  },
  "dashboard/agency/sales-over-time": {
    body: {
      from: "",
      to: "",
      interval: "day",
      timeZone: "UTC",
      currency: "USD",
      points: [
        { period: "2026-12-16T00:00:00+00:00", reserves: 2, counterReserves: 1, onlineReserves: 1, people: 3, revenue: 250, counterRevenue: 50, onlineRevenue: 200, commission: 21.5 },
      ],
    },
  },
  "dashboard/agency/top-packages": {
    body: { currency: "USD", items: [{ id: "p1", name: "Varadero week", isSingleOffer: false, isActive: true, reserves: 1, people: 2, revenue: 200, availablePlaces: 8 }] },
  },
  "dashboard/agency/top-offers": {
    body: { currency: "USD", items: [{ id: "o1", name: "Hotel Sol", type: "hotel", isActive: true, startDate: null, reserves: 1, people: 2, revenue: 200, availablePlaces: 8 }] },
  },
  "dashboard/agency/employees": {
    body: { currency: "USD", items: [{ id: "u1", name: "Ana", email: "ana@agency.com", role: "EmployeeAgency", isActive: true, tickets: 1, people: 1, revenue: 50 }] },
  },
};

describe("the dashboard of the agency", () => {
  let api: ReturnType<typeof fakeApi>;
  const calls = (path: string) =>
    api.mock.calls.map((c) => decodeURIComponent(c[0].toString())).filter((u) => u.includes(path));

  beforeEach(() => {
    api = fakeApi(routes);
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows the sales of the period against the previous one, the rankings and the users", async () => {
    render(<DashboardAgency />);

    expect(await screen.findByText("$250.00")).toBeInTheDocument();
    // 250 against 200
    expect(screen.getAllByText("25.0%").length).toBeGreaterThan(0);
    expect(screen.getByText("1 at the counter · 1 online")).toBeInTheDocument();
    expect(await screen.findByText("Varadero week")).toBeInTheDocument();
    expect(await screen.findByText("Hotel Sol")).toBeInTheDocument();
    expect(await screen.findByText("Ana")).toBeInTheDocument();
    expect(calls("dashboard/agency/summary")[0]).toMatch(/from=.+&to=.+&interval=day/);
    expect(calls("dashboard/agency/top-packages")[0]).toMatch(/top=10&orderBy=revenue/);
  });

  it("asks again for the series by week and the rankings by reserves", async () => {
    render(<DashboardAgency />);
    await screen.findByText("Varadero week");

    fireEvent.click(screen.getByText("Week"));
    await vi.waitFor(() => expect(calls("sales-over-time").at(-1)).toMatch(/interval=week/));

    fireEvent.click(screen.getAllByText("Reserves").find((x) => x.closest(".ant-segmented"))!);
    await vi.waitFor(() => expect(calls("top-packages").at(-1)).toMatch(/orderBy=reserves/));
  });
});
