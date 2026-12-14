import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import RemoteSelect, { FetchOptions } from "./RemoteSelect";

describe("RemoteSelect", () => {
  it("loads the first options without a search", async () => {
    const fetchOptions = vi.fn<FetchOptions>().mockResolvedValue([]);

    render(<RemoteSelect fetchOptions={fetchOptions} />);

    await waitFor(() => expect(fetchOptions).toHaveBeenCalledWith(""));
  });

  it("fetches by id the label of a value it does not know", async () => {
    const fetchOptions = vi.fn<FetchOptions>(async (_search, ids) =>
      ids ? [{ value: "h1", label: "The Ritz" }] : []
    );

    render(<RemoteSelect fetchOptions={fetchOptions} value="h1" />);

    await waitFor(() =>
      expect(fetchOptions).toHaveBeenCalledWith("", ["h1"])
    );
    expect(await screen.findByText("The Ritz")).toBeInTheDocument();
  });
});
