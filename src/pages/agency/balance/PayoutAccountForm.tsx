import { FC, useEffect } from "react";
import { Form, Input, Typography } from "antd";
import { useTranslation } from "react-i18next";
import FormModal from "../../../common/FormModal";
import { ApiResponse } from "../../../types/api";
import { PayoutAccount, PayoutAccountForm as PayoutAccountFormType } from "../../../types/settlements";

export interface PayoutAccountFormProps {
  open: boolean;
  account: PayoutAccount | null;
  onOk: (form: PayoutAccountFormType) => Promise<ApiResponse<unknown>>;
  onCancel: () => void;
}

// Where the platform pays the agency, set by its admin with their password. It
// is verified at once when the holder is the legal name of the agency;
// otherwise the platform verifies it.
const PayoutAccountForm: FC<PayoutAccountFormProps> = ({ open, account, onOk, onCancel }) => {
  const { t } = useTranslation("payments");
  const [form] = Form.useForm<PayoutAccountFormType>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({
      holder: account?.holder ?? "",
      bank: account?.bank ?? "",
      // the API gives it masked: a new one is typed again
      accountNumber: "",
      currency: account?.currency ?? "USD",
      password: "",
    });
  }, [open, account, form]);

  return (
    <FormModal
      open={open}
      title={t("payout.formTitle")}
      form={form}
      onCancel={onCancel}
      onFinish={(values) =>
        onOk({
          holder: values.holder.trim(),
          bank: values.bank.trim(),
          accountNumber: values.accountNumber.replace(/\s/g, ""),
          currency: values.currency.toUpperCase(),
          password: values.password,
        })
      }
    >
      <Typography.Paragraph type="secondary" className="span-2">
        {t("payout.formHint")}
      </Typography.Paragraph>
      <Form.Item
        name="holder"
        label={t("payout.holder")}
        rules={[{ required: true, message: t("payout.holderRequired") }]}
      >
        <Input maxLength={150} />
      </Form.Item>
      <Form.Item
        name="bank"
        label={t("payout.bank")}
        rules={[{ required: true, message: t("payout.bankRequired") }]}
      >
        <Input maxLength={150} />
      </Form.Item>
      <Form.Item
        name="accountNumber"
        label={t("payout.accountNumber")}
        rules={[{ required: true, message: t("payout.accountNumberRequired") }]}
      >
        <Input maxLength={64} inputMode="numeric" autoComplete="off" />
      </Form.Item>
      <Form.Item
        name="currency"
        label={t("payout.currency")}
        normalize={(v?: string) => v?.toUpperCase()}
        rules={[
          { required: true, message: t("payout.currencyRequired") },
          { pattern: /^[A-Z]{3}$/, message: t("payout.currencyInvalid") },
        ]}
      >
        <Input maxLength={3} placeholder="USD" />
      </Form.Item>
      <Form.Item
        name="password"
        label={t("payout.password")}
        className="span-2"
        extra={t("payout.passwordHelp")}
        rules={[{ required: true, message: t("payout.passwordRequired") }]}
      >
        <Input.Password autoComplete="current-password" />
      </Form.Item>
    </FormModal>
  );
};

export default PayoutAccountForm;
