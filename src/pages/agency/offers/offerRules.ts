import { FormRule } from "antd";
import dayjs from "dayjs";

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
      new Error("The end date must be after the start date")
    );
  },
});
