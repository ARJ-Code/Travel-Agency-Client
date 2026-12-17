import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ExportButton from "./ExportButton";
import { apiExport } from "../api/fetch";

// the file of an export, or the ProblemDetails of its error
const fileResponse = () =>
  new Response("id,name\r\n1,Hotel\r\n", {
    status: 200,
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="hotel-offers-2026-12-17.csv"',
    },
  });

describe("the export of a table", () => {
  let api: ReturnType<typeof vi.fn>;
  let saved: string[];

  beforeEach(() => {
    localStorage.setItem("token", "token");
    saved = [];
    URL.createObjectURL = vi.fn(() => "blob:file");
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved.push(this.download);
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const exportHotels = (format: "csv" | "xlsx") =>
    apiExport<{ name: string; price: number }>(
      "HotelOffer",
      { top: 10, skip: 20, count: true, filter: { name: { contains: "sea" } }, orderBy: [["price", "desc"]] },
      format
    );

  it("downloads the current query of the table: its filters, order and page", async () => {
    api = vi.fn(async () => fileResponse());
    vi.stubGlobal("fetch", api);
    render(<ExportButton onExport={exportHotels} />);

    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(await screen.findByText("CSV"));

    await vi.waitFor(() => expect(saved).toEqual(["hotel-offers-2026-12-17.csv"]));
    const [url, init] = api.mock.calls[0] as [string, RequestInit];
    const query = decodeURIComponent(url);
    expect(query).toMatch(/HotelOffer\/export\?/);
    expect(query).toMatch(/\$filter=contains\(name,'sea'\)/);
    expect(query).toMatch(/\$orderby=price desc/);
    expect(query).toMatch(/&format=csv$/);
    expect(query).toMatch(/\$top=10/);
    expect(query).toMatch(/\$skip=20/);
    expect(query).not.toMatch(/\$count/);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer token");
  });

  it("asks for Excel", async () => {
    api = vi.fn(async () => fileResponse());
    vi.stubGlobal("fetch", api);
    render(<ExportButton onExport={exportHotels} />);

    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(await screen.findByText("Excel"));

    await vi.waitFor(() => expect(api).toHaveBeenCalled());
    expect(decodeURIComponent(api.mock.calls[0][0] as string)).toMatch(/format=xlsx$/);
  });

  it("shows why the API refused it", async () => {
    api = vi.fn(
      async () =>
        new Response(JSON.stringify({ status: 400, detail: "The export has 60000 rows" }), { status: 400 })
    );
    vi.stubGlobal("fetch", api);
    render(<ExportButton onExport={exportHotels} />);

    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(await screen.findByText("CSV"));

    expect(await screen.findByText("The export has 60000 rows")).toBeInTheDocument();
    expect(saved).toEqual([]);
  });
});
