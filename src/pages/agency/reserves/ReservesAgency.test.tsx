import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ReactNode } from "react";
import ReservesAgency from "./ReservesAgency";
import { fakeApi } from "../../../test/api";
import { UserContext } from "../../../context/UserContext";
import { Roles, User } from "../../../types/auth";

const reserve = {
  id: "r1",
  quantity: 2,
  status: "Confirmed",
  package: { name: "Caribbean week", isSingleOffer: false },
  userIdentities: [],
};

const onlineReserve = {
  ...reserve,
  user: { name: "Ana", email: "ana@mail.com" },
  payment: {
    price: 450.5,
    currency: "USD",
    status: "Completed",
    refundedAmount: 0,
    provider: "Stripe",
  },
};

const asRole = (role: Roles, children: ReactNode) => {
  const user = { id: "u1", name: "Eva", token: "jwt", role } as User;
  return (
    <UserContext.Provider value={{ user, login: () => {}, logout: () => {} }}>
      {children}
    </UserContext.Provider>
  );
};

describe("the reserves of an agency", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lists one kind per page", async () => {
    const api = fakeApi({
      reserveTicket: { body: [], total: 0 },
      reserveTourist: { body: [onlineReserve], total: 1 },
    });
    vi.stubGlobal("fetch", api);

    render(asRole(Roles.EmployeeAgency, <ReservesAgency kind="counter" />));

    expect(await screen.findByRole("heading", { level: 1, name: "Tickets sold" })).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(expect.stringContaining("/reserveTicket?"), expect.anything())
    );
    expect(api).not.toHaveBeenCalledWith(expect.stringContaining("/reserveTourist?"), expect.anything());
  });

  it("shows the count of every page, the money of the page and the state of reserves and payments, without cards", async () => {
    const api = fakeApi({
      reserveTicket: { body: [], total: 0 },
      reserveTourist: {
        body: [
          onlineReserve,
          {
            ...onlineReserve,
            id: "r2",
            status: "Cancelled",
            payment: { ...onlineReserve.payment, status: "Refunded", refundedAmount: 450.5 },
          },
        ],
        total: 12,
      },
    });
    vi.stubGlobal("fetch", api);

    render(asRole(Roles.EmployeeAgency, <ReservesAgency kind="online" />));

    expect(await screen.findAllByText("Caribbean week")).toHaveLength(2);
    expect(screen.getByText("12 reserves")).toBeInTheDocument();
    expect(screen.getByText("This page: $901.00")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Paid")).toBeInTheDocument();
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.getByText("Refunded")).toBeInTheDocument();
    expect(screen.getByText("$450.50 back")).toBeInTheDocument();
    expect(screen.queryByText(/••••/)).not.toBeInTheDocument();
    // an employee downloads receipts and tickets but does not refund
    expect(screen.getAllByRole("button", { name: "Receipt" }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /Cancel and refund/ })).not.toBeInTheDocument();

    const url = decodeURIComponent(
      api.mock.calls.map(([u]) => u.toString()).find((u) => u.includes("/reserveTourist?"))!
    );
    expect(url).toContain("status,expiresAt,startsAt,refundAmount");
    expect(url).toContain("payment($select=price,currency,status,refundedAmount,provider)");
  });

  it("lets a manager cancel an online reserve with a partial refund", async () => {
    const api = fakeApi({
      reserveTicket: { body: [], total: 0 },
      reserveTourist: { body: [onlineReserve], total: 1 },
      "POST reserveTourist/r1/cancel": {
        body: {
          id: "r1",
          status: "Cancelled",
          refundAmount: 100,
          currency: "USD",
          paymentStatus: "PartiallyRefunded",
        },
      },
    });
    vi.stubGlobal("fetch", api);

    render(asRole(Roles.ManagerAgency, <ReservesAgency kind="online" />));

    fireEvent.click(
      await screen.findByRole("button", { name: "Cancel and refund the reserve of Caribbean week" })
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Up to $450.50; empty refunds everything")).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText(/Amount to refund/), {
      target: { value: "100" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel and refund" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/reserveTourist\/r1\/cancel$/),
        expect.objectContaining({ method: "POST", body: JSON.stringify({ amount: 100 }) })
      )
    );
  });
});
