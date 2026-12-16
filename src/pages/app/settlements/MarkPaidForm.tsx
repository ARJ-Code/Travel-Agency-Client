import { FC, useEffect, useState } from "react";
import { Alert, Descriptions, Form, Input, Spin, Tag } from "antd";
import { useTranslation } from "react-i18next";
import FormModal from "../../../common/FormModal";
import { adminAgency } from "../../../api/admin";
import { ApiResponse } from "../../../types/api";
import { PayoutAccount, Settlement } from "../../../types/settlements";
import { formatMoney } from "../../../common/format";

export interface MarkPaidFormProps {
  settlement?: Settlement;
  agencyName?: string;
  onOk: (reference: string) => Promise<ApiResponse<unknown>>;
  onCancel: () => void;
}

// The platform records the transfer of a payout: where to send it (the payout
// account of the agency) and the reference of the transfer made.
const MarkPaidForm: FC<MarkPaidFormProps> = ({ settlement, agencyName, onOk, onCancel }) => {
  const { t } = useTranslation("payments");
  const [form] = Form.useForm<{ reference: string }>();
  // undefined while loading, null when the agency has none
  const [account, setAccount] = useState<PayoutAccount | null>();

  useEffect(() => {
    if (!settlement) return;
    let active = true;
    form.resetFields();
    setAccount(undefined);
    adminAgency()
      .payoutAccount(settlement.agencyId)
      .then((response) => {
        if (active) setAccount(response.ok ? (response.value ?? null) : null);
      });
    return () => {
      active = false;
    };
  }, [settlement, form]);

  return (
    <FormModal
      open={!!settlement}
      title={t("settlementsApp.markPaidTitle", {
        amount: settlement ? formatMoney(settlement.amount, settlement.currency) : "",
        name: agencyName ?? "",
      })}
      form={form}
      okText={t("settlementsApp.markPaid")}
      onCancel={onCancel}
      onFinish={(values) => onOk(values.reference.trim())}
    >
      <div className="span-2 mb-5">
        {account === undefined ? (
          <Spin />
        ) : account === null ? (
          <Alert type="warning" showIcon title={t("settlementsApp.noAccount")} />
        ) : (
          <Descriptions size="small" column={1} title={t("payout.title")}>
            <Descriptions.Item label={t("payout.holder")}>{account.holder}</Descriptions.Item>
            <Descriptions.Item label={t("payout.bank")}>{account.bank}</Descriptions.Item>
            <Descriptions.Item label={t("payout.accountNumber")}>
              {account.accountNumber}
            </Descriptions.Item>
            <Descriptions.Item label={t("payout.currency")}>{account.currency}</Descriptions.Item>
            <Descriptions.Item label={t("payout.state")}>
              {account.verified ? (
                <Tag color="green">{t("payout.verified")}</Tag>
              ) : (
                <Tag color="gold">{t("payout.unverified")}</Tag>
              )}
            </Descriptions.Item>
          </Descriptions>
        )}
      </div>
      <Form.Item
        name="reference"
        label={t("settlementsApp.reference")}
        className="span-2"
        rules={[{ required: true, whitespace: true, message: t("settlementsApp.referenceRequired") }]}
      >
        <Input maxLength={100} />
      </Form.Item>
    </FormModal>
  );
};

export default MarkPaidForm;
