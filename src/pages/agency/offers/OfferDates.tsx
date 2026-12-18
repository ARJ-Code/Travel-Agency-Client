import { FC } from "react";
import { DatePicker, Form, Switch } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { dateFormat, disabledPast, endDateRule, OfferDatesData } from "./offerRules";

// the date fields of an offer form: fixed dates, or none and optionally the
// end of the sale
const OfferDates: FC = () => {
  const { t } = useTranslation("agency");
  const form = Form.useFormInstance<OfferDatesData>();

  const disableEndDate = (current: dayjs.Dayjs) => {
    const startDate = form.getFieldValue("startDate");
    return current && current < startDate;
  };

  return (
    <>
      <Form.Item
        name="noDates"
        label={t("offerDates.noDates")}
        valuePropName="checked"
        className="span-2"
        extra={t("offerDates.noDatesExtra")}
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
              label={t("offerDates.saleUntil")}
              extra={t("offerDates.saleUntilExtra")}
            >
              <DatePicker showTime disabledDate={disabledPast} format={dateFormat} />
            </Form.Item>
          ) : (
            <>
              <Form.Item
                name="startDate"
                label={t("offerDates.startDate")}
                rules={[{ required: true, message: t("offerDates.startDateRequired") }]}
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
                label={t("offerDates.endDate")}
                dependencies={["startDate"]}
                rules={[
                  { required: true, message: t("offerDates.endDateRequired") },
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
