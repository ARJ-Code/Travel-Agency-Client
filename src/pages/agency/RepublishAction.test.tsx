import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import dayjs, { Dayjs } from "dayjs";
import RepublishAction from "./RepublishAction";
import { offer, pack } from "../../test/builders";
import { HotelOfferType } from "../../types/offers";
import { Package } from "../../types/packages";

vi.mock("antd", async importOriginal => ({
  ...await importOriginal<typeof import("antd")>(),
  DatePicker: ({ id, onChange }: { id: string; onChange: (date: Dayjs) => void }) =>
    <input id={id} onChange={event => onChange(dayjs(event.target.value))} />,
}));

const open = (product: HotelOfferType | Package) => {
  const save = vi.fn().mockResolvedValue({ ok: true });
  const onSuccess = vi.fn();
  render(<RepublishAction product={product} disabled={false} save={save} onSuccess={onSuccess} />);
  fireEvent.click(screen.getByRole("button", { name: "Republish" }));
  return { save, dialog: within(screen.getByRole("dialog")), onSuccess };
};
const start = "2030-01-01T12:00:00Z";

describe("republishing", () => {
  it("previews every new package date and submits a single start instant", async () => {
    const product = pack({ hotelOffers: [
      offer({ id: "one", name: "First" }) as HotelOfferType,
      offer({ id: "two", name: "Second", startDate: "2027-01-12T10:00:00Z" }) as HotelOfferType,
    ] });
    const { dialog, save, onSuccess } = open(product);
    fireEvent.change(dialog.getByRole("textbox"), { target: { value: start } });
    expect(dialog.getByText(/Second ·/)).toHaveTextContent(dayjs(start).add(2, "day").format("YYYY-MM-DD HH:mm"));
    fireEvent.click(dialog.getByRole("button", { name: "Republish" }));
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(save).toHaveBeenCalledWith(product.id, { startDate: dayjs(start).toISOString() });
  });

  it("submits an offer with its new dates and overrides", async () => {
    const product = offer({}) as HotelOfferType;
    const { dialog, save } = open(product);
    const [from, to] = dialog.getAllByRole("textbox");
    fireEvent.change(from, { target: { value: start } });
    fireEvent.change(to, { target: { value: start } });
    fireEvent.change(dialog.getAllByRole("spinbutton")[0], { target: { value: "42" } });
    fireEvent.click(dialog.getByRole("button", { name: "Republish" }));
    await vi.waitFor(() => expect(save).toHaveBeenCalledWith(product.id, {
      startDate: dayjs(start).toISOString(), endDate: dayjs(start).toISOString(), price: 42, availability: undefined,
    }));
  });

  it("hides the action when a package includes an open offer", () => {
    const product = pack({ hotelOffers: [offer({ startDate: null, endDate: null }) as HotelOfferType] });
    render(<RepublishAction product={product} disabled={false} save={vi.fn()} onSuccess={vi.fn()} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
