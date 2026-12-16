import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CheckTicket from "./CheckTicket";
import { fakeApi } from "../../../test/api";

const result = (checkedInAt: string | null) => ({
  valid: true,
  reason: null,
  reserveId: "r1",
  status: "Confirmed",
  package: "Caribbean week",
  startsAt: "2027-01-10T10:00:00Z",
  people: ["Ana Pérez", "Luis Gómez"],
  checkedInAt,
});

const paste = (token: string) => {
  fireEvent.change(screen.getByLabelText(/Code of the ticket/), { target: { value: token } });
  fireEvent.click(screen.getByRole("button", { name: /Check$/ }));
};

describe("checking a ticket", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows a valid ticket with its people and checks them in", async () => {
    let checkedIn = false;
    const api = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(init!.body as string);
      checkedIn = checkedIn || body.checkIn;
      return new Response(
        JSON.stringify(result(body.checkIn ? "2027-01-10T09:00:00Z" : null)),
        { status: 200 }
      );
    });
    vi.stubGlobal("fetch", api);
    render(<CheckTicket />);

    paste("signed.token");

    expect(await screen.findByText("Valid")).toBeInTheDocument();
    expect(screen.getByText("Caribbean week")).toBeInTheDocument();
    expect(screen.getByText("Ana Pérez, Luis Gómez")).toBeInTheDocument();
    expect(screen.getByText("Not yet")).toBeInTheDocument();
    expect(api).toHaveBeenCalledWith(
      expect.stringMatching(/\/tickets\/check$/),
      expect.objectContaining({ body: JSON.stringify({ token: "signed.token", checkIn: false }) })
    );

    fireEvent.click(screen.getByRole("button", { name: /Check in/ }));

    await vi.waitFor(() => expect(checkedIn).toBe(true));
    await vi.waitFor(() => expect(screen.queryByText("Not yet")).not.toBeInTheDocument());
    expect(screen.queryByRole("button", { name: /Check in/ })).not.toBeInTheDocument();
  });

  it("says why a ticket is not valid", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({
        "tickets/check": {
          body: { ...result(null), valid: false, status: "Cancelled", reason: "The reserve was cancelled" },
        },
      })
    );
    render(<CheckTicket />);

    paste("signed.token");

    expect(await screen.findByText("Not valid")).toBeInTheDocument();
    expect(screen.getByText("The reserve was cancelled")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Check in/ })).not.toBeInTheDocument();
  });

  it("shows the error of a forged token", async () => {
    vi.stubGlobal(
      "fetch",
      fakeApi({ "tickets/check": { status: 400, body: { detail: "The ticket is not valid" } } })
    );
    render(<CheckTicket />);

    paste("forged");

    expect(await screen.findByText("The ticket is not valid")).toBeInTheDocument();
  });
});
