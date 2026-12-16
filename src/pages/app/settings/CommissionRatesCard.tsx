import { FC, useEffect, useState } from "react";
import { Button, Card, Form, InputNumber, Typography, message } from "antd";
import { useTranslation } from "react-i18next";
import { paymentSettings } from "../../../api/payments";
import { CommissionRates } from "../../../types/settlements";
import { showApiErrors } from "../../../common/apiErrors";

// The commissions of the platform (percent): on online sales and on counter
// sales, the counter one lower. Every user of the app reads them; only its
// admin changes them (for the sales from then on).
const CommissionRatesCard: FC<{ isAdmin: boolean }> = ({ isAdmin }) => {
  const { t } = useTranslation("payments");
  const [form] = Form.useForm<CommissionRates>();
  const [rates, setRates] = useState<CommissionRates>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    paymentSettings()
      .commissionRates()
      .then((response) => {
        if (response.ok && response.value) {
          setRates(response.value);
          form.setFieldsValue(response.value);
        } else if (!response.ok) message.error(response.message);
      });
  }, [form]);

  const save = async (values: CommissionRates) => {
    setSaving(true);
    const response = await paymentSettings().setCommissionRates(values);
    setSaving(false);
    if (!response.ok) {
      showApiErrors(form, response);
      return;
    }
    setRates(response.value);
    message.success(t("rates.saved"));
  };

  return (
    <Card className="m-10" title={t("rates.title")}>
      <Typography.Paragraph type="secondary">{t("rates.hint")}</Typography.Paragraph>
      {rates && (
        <p className="settings-fee">
          <span className="settings-fee-amount">{rates.online}%</span>{" "}
          <Typography.Text type="secondary">{t("rates.onlineLabel")}</Typography.Text>{" "}
          <span className="settings-fee-amount">{rates.counter}%</span>{" "}
          <Typography.Text type="secondary">{t("rates.counterLabel")}</Typography.Text>
        </p>
      )}
      {isAdmin && (
        <Form
          layout="vertical"
          form={form}
          onFinish={save}
          className="form-grid"
          requiredMark="optional"
        >
          <Form.Item
            name="online"
            label={t("rates.online")}
            rules={[{ required: true, message: t("rates.required") }]}
          >
            <InputNumber min={0} max={100} precision={2} suffix="%" />
          </Form.Item>
          <Form.Item
            name="counter"
            label={t("rates.counter")}
            dependencies={["online"]}
            rules={[
              { required: true, message: t("rates.required") },
              ({ getFieldValue }) => ({
                validator: (_, value?: number) =>
                  value == null || value < getFieldValue("online")
                    ? Promise.resolve()
                    : Promise.reject(new Error(t("rates.counterLower"))),
              }),
            ]}
          >
            <InputNumber min={0} max={100} precision={2} suffix="%" />
          </Form.Item>
          <Form.Item className="span-2">
            <Button type="primary" htmlType="submit" loading={saving}>
              {t("rates.save")}
            </Button>
          </Form.Item>
        </Form>
      )}
    </Card>
  );
};

export default CommissionRatesCard;
