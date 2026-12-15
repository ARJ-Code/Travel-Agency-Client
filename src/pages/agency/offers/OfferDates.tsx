import { FC } from "react";
import { DatePicker, Form, Switch } from "antd";
import dayjs from "dayjs";
import { dateFormat, disabledPast, endDateRule, OfferDatesData } from "./offerRules";

// the date fields of an offer form: fixed dates, or none and optionally the
// end of the sale
const OfferDates: FC = () => {
  const form = Form.useFormInstance<OfferDatesData>();

  const disableEndDate = (current: dayjs.Dayjs) => {
    const startDate = form.getFieldValue("startDate");
    return current && current < startDate;
  };

  return (
    <>
      <Form.Item
        name="noDates"
        label="No fixed dates"
        valuePropName="checked"
        className="span-2"
        extra="For an offer that can be booked any day: the tourist chooses the date of the trip"
      >
        <Switch />
      </Form.Item>

      <Form.Item
        noStyle
        shouldUpdate={(before, after) => before.noDates !== after.noDates}
      >
        {({ getFieldValue }) =>
          getFieldValue("noDates") ? (
            <Form.Item
              name="saleUntil"
              label="On sale until"
              extra="Leave it empty to sell it always"
            >
              <DatePicker showTime disabledDate={disabledPast} format={dateFormat} />
            </Form.Item>
          ) : (
            <>
              <Form.Item
                name="startDate"
                label="Start date"
                rules={[{ required: true, message: "Select the start date" }]}
              >
                <DatePicker
                  showTime
                  disabledDate={disabledPast}
                  allowClear={false}
                  format={dateFormat}
                />
              </Form.Item>

              <Form.Item
                name="endDate"
                label="End date"
                dependencies={["startDate"]}
                rules={[
                  { required: true, message: "Select the end date" },
                  endDateRule,
                ]}
              >
                <DatePicker
                  showTime
                  disabledDate={disableEndDate}
                  allowClear={false}
                  format={dateFormat}
                />
              </Form.Item>
            </>
          )
        }
      </Form.Item>
    </>
  );
};

export default OfferDates;
