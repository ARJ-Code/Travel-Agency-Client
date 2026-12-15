import { FormRule } from "antd";
import dayjs from "dayjs";
import i18n from "../../../i18n";
import { Offer } from "../../../types/offers";

export const dateFormat = "YYYY-MM-DD HH:mm";

// an offer starts in the future
export const disabledPast = (current: dayjs.Dayjs) =>
  current && current < dayjs();

// the API rejects an offer that ends before it starts
export const endDateRule: FormRule = ({ getFieldValue }) => ({
  validator(_, value?: dayjs.Dayjs) {
    const start: dayjs.Dayjs | undefined = getFieldValue("startDate");
    if (!value || !start || !value.isBefore(start)) return Promise.resolve();
    return Promise.reject(
      new Error(i18n.t("agency:offerDates.endDateAfterStart"))
    );
  },
});

// the dates of an offer form: fixed, or none and optionally the end of the sale
export interface OfferDatesData {
  noDates?: boolean;
  startDate?: dayjs.Dayjs;
  endDate?: dayjs.Dayjs;
  saleUntil?: dayjs.Dayjs;
}

// what the API takes: both dates, or none and the end of the sale (optional)
export const offerDatesRequest = (v: OfferDatesData) =>
  v.noDates
    ? { startDate: null, endDate: null, saleUntil: v.saleUntil?.toISOString() ?? null }
    : {
        startDate: v.startDate!.toISOString(),
        endDate: v.endDate!.toISOString(),
        saleUntil: null,
      };

export const offerDatesForm = (o: Offer): OfferDatesData => ({
  noDates: !o.startDate,
  startDate: o.startDate ? dayjs(o.startDate) : undefined,
  endDate: o.endDate ? dayjs(o.endDate) : undefined,
  saleUntil: o.saleUntil ? dayjs(o.saleUntil) : undefined,
});
