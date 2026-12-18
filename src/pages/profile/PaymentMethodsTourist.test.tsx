import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PaymentMethodsTourist from "./PaymentMethodsTourist";
import { fakeApi } from "../../test/api";

const methods = [
  { id: "m1", type: "card", label: "Visa ···· 4242", isDefault: true, createdAt: "2026-01-01T00:00:00Z" },
  { id: "m2", type: "card", label: "Mastercard ···· 4444", isDefault: false, createdAt: "2026-02-01T00:00:00Z" },
];

describe("the saved payment methods of a tourist", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lists them with the default one marked and changes the default", async () => {
    const api = fakeApi({
      "tourist/me/payment-methods": { body: methods },
      "POST tourist/me/payment-methods/m2/default": { status: 204 },
    });
    vi.stubGlobal("fetch", api);
    render(<PaymentMethodsTourist />);

    expect(await screen.findByText("Visa ···· 4242")).toBeInTheDocument();
    expect(screen.getByText("Default")).toBeInTheDocument();
    // the default one cannot be made default again
    expect(screen.queryByRole("button", { name: "Make Visa ···· 4242 the default" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Make Mastercard ···· 4444 the default" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/tourist\/me\/payment-methods\/m2\/default$/),
        expect.objectContaining({ method: "POST" })
      )
    );
  });

  it("deletes one after confirming", async () => {
    const api = fakeApi({
      "tourist/me/payment-methods": { body: methods },
      "DELETE tourist/me/payment-methods/m2": { status: 204 },
    });
    vi.stubGlobal("fetch", api);
    render(<PaymentMethodsTourist />);

    fireEvent.click(await screen.findByRole("button", { name: "Delete Mastercard ···· 4444" }));
    expect(await screen.findByText("Delete Mastercard ···· 4444?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    await vi.waitFor(() =>
      expect(api).toHaveBeenCalledWith(
        expect.stringMatching(/\/tourist\/me\/payment-methods\/m2$/),
        expect.objectContaining({ method: "DELETE" })
      )
    );
  });

  it("explains how to save one when there are none", async () => {
    vi.stubGlobal("fetch", fakeApi({ "tourist/me/payment-methods": { body: [] } }));
    render(<PaymentMethodsTourist />);

    expect(await screen.findByText(/No saved payment methods/)).toBeInTheDocument();
  });
});
