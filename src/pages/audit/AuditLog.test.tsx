import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import AuditLog from "./AuditLog";
import { fakeApi } from "../../test/api";

const entry = {
  id: "e1",
  createdAt: "2026-12-15T10:00:00Z",
  userId: "0b7c2f4e-0000-0000-0000-000000000000",
  userRole: "AdminAgency",
  action: "HotelOfferDeactivated",
  targetType: "HotelOffer",
  targetId: "5f0e1d2c-0000-0000-0000-000000000000",
  agencyId: "a1",
  data: JSON.stringify({ before: { isActive: true }, after: { isActive: false } }),
};

describe("the audit log", () => {
  let api: ReturnType<typeof fakeApi>;

  beforeEach(() => {
    api = fakeApi({ AdminAudit: { body: [entry], total: 1 } });
    vi.stubGlobal("fetch", api);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows who did what, newest first", async () => {
    render(<AuditLog />);

    expect(await screen.findByText("Hotel offer deactivated")).toBeInTheDocument();
    expect(screen.getByText("isActive: true → false")).toBeInTheDocument();
    expect(screen.getByText("Agency admin")).toBeInTheDocument();
    expect(decodeURIComponent(api.mock.calls[0][0].toString())).toMatch(/\$orderby=createdAt desc/);
  });

  it("searches an id in the targets and the users", async () => {
    render(<AuditLog />);
    await screen.findByText("Hotel offer deactivated");

    fireEvent.change(screen.getByPlaceholderText("Search"), { target: { value: entry.targetId } });
    fireEvent.keyDown(screen.getByPlaceholderText("Search"), { key: "Enter", code: "Enter" });

    await vi.waitFor(() =>
      expect(decodeURIComponent(api.mock.calls.at(-1)![0].toString())).toMatch(
        new RegExp(`\\(targetId eq ${entry.targetId}\\) or \\(userId eq ${entry.targetId}\\)`)
      )
    );
  });
});
