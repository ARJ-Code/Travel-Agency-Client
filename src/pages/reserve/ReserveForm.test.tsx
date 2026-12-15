import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ReserveForm from "./ReserveForm";

const renderForm = (dates: { startDate: string | null; endDate: string | null; saleUntil: string | null }) =>
  render(
    <ReserveForm
      availability={5}
      dates={dates}
      open
      isOnline={false}
      onOk={vi.fn()}
      onCancel={vi.fn()}
    />
  );

describe("the reserve form", () => {
  it("asks for the date of the trip of an offer without dates", async () => {
    renderForm({ startDate: null, endDate: null, saleUntil: null });

    expect(await screen.findByText("Travel date")).toBeInTheDocument();
  });

  it("takes the dates of an offer with dates", async () => {
    renderForm({
      startDate: "2027-01-10T10:00:00Z",
      endDate: "2027-01-15T10:00:00Z",
      saleUntil: null,
    });

    expect(await screen.findByText("Reserver")).toBeInTheDocument();
    expect(screen.queryByText("Travel date")).not.toBeInTheDocument();
  });

  it("offers the saved travelers of a tourist", async () => {
    render(
      <ReserveForm
        availability={5}
        dates={{ startDate: "2027-01-10T10:00:00Z", endDate: "2027-01-15T10:00:00Z", saleUntil: null }}
        open
        isOnline
        travelers={vi.fn(async () => [])}
        onOk={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(await screen.findByText("Saved travelers")).toBeInTheDocument();
    expect(screen.getByText("Save the new people as travelers")).toBeInTheDocument();
  });

  it("has no saved travelers at the counter", async () => {
    renderForm({ startDate: "2027-01-10T10:00:00Z", endDate: "2027-01-15T10:00:00Z", saleUntil: null });

    expect(await screen.findByText("Reserver")).toBeInTheDocument();
    expect(screen.queryByText("Saved travelers")).not.toBeInTheDocument();
  });
});
