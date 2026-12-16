import { FC, useEffect } from "react";
import { Form, InputNumber, Typography } from "antd";
import { useTranslation } from "react-i18next";
import FormModal from "../../../common/FormModal";
import { ApiResponse } from "../../../types/api";
import { CancelReserveForm } from "../../../types/payments";
import { formatMoney } from "../../../common/format";

export interface RefundTarget {
  name: string;
  // what can still be refunded: the price minus what was refunded
  max: number;
  currency: string;
  online: boolean;
}

export interface RefundReserveFormProps {
  target?: RefundTarget;
  onOk: (form: CancelReserveForm) => Promise<ApiResponse<unknown>>;
  onCancel: () => void;
}

// The agency cancels a reserve and gives back any amount up to its price
// (everything when it is left empty): online through Stripe, at the counter
// recorded as paid there.
const RefundReserveForm: FC<RefundReserveFormProps> = ({ target, onOk, onCancel }) => {
  const { t } = useTranslation("payments");
  const [form] = Form.useForm<CancelReserveForm>();

  useEffect(() => {
    if (target) form.resetFields();
  }, [target, form]);

  return (
    <FormModal
      open={!!target}
      title={t("refund.title", { name: target?.name ?? "" })}
      form={form}
      okText={t("refund.ok")}
      onCancel={onCancel}
      onFinish={(values) =>
        onOk({ amount: values.amount === null ? undefined : values.amount })
      }
    >
      <Typography.Paragraph type="secondary" className="span-2">
        {t(target?.online ? "refund.online" : "refund.counter")}
      </Typography.Paragraph>
      <Form.Item
        name="amount"
        label={t("refund.amount")}
        extra={t("refund.amountHelp", {
          max: formatMoney(target?.max ?? 0, target?.currency ?? "USD"),
        })}
        rules={[
          {
            type: "number",
            min: 0.01,
            max: target?.max,
            message: t("refund.amountRange", {
              max: formatMoney(target?.max ?? 0, target?.currency ?? "USD"),
            }),
          },
        ]}
      >
        <InputNumber min={0} max={target?.max} precision={2} step={1} className="w-full" />
      </Form.Item>
    </FormModal>
  );
};

export default RefundReserveForm;
