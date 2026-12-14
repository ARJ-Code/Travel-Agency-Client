import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ReservesAgency from "./ReservesAgency";
import { fakeApi } from "../../../test/api";

const reserve = {
  id: "r1",
  quantity: 2,
  package: { name: "Caribbean week", isSingleOffer: false },
  userIdentities: [],
};

describe("the reserves of an agency", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows the count of every page, the money of the page and only the end of the cards", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        reserveTicket: { body: [], total: 0 },
        reserveTourist: {
          body: [
            {
              ...reserve,
              user: { name: "Ana", email: "ana@mail.com" },
              payment: { price: 450.5, currency: "USD", creditCard: "4111111111111111" },
            },
          ],
          total: 12,
        },
      })
    );

    render(<ReservesAgency />);

    expect(await screen.findByText("Caribbean week")).toBeInTheDocument();
    expect(screen.getByText("12 reserves")).toBeInTheDocument();
    expect(screen.getByText("This page: $450.50")).toBeInTheDocument();
    expect(screen.getByText("•••• 1111")).toBeInTheDocument();
    expect(screen.queryByText("4111111111111111")).not.toBeInTheDocument();
  });
});
