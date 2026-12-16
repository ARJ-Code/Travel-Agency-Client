import { FC, useEffect, useState } from "react";
import { Button, Card, Form, InputNumber, Popconfirm, Space, Typography, message } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { agency } from "../../../api/agency";
import { paymentSettings } from "../../../api/payments";
import { AgencyProfile } from "../../../types/agency";
import { CancellationTier } from "../../../types/payments";
import { showApiErrors } from "../../../common/apiErrors";
import CancellationPolicyView from "../../../common/payments/CancellationPolicyView";

export interface CancellationPolicyCardProps {
  // its own policy, or null for the platform's
  policy: CancellationTier[] | null;
  canEdit: boolean;
  onSaved: (profile: AgencyProfile) => void;
}

// The cancellation policy of the new reserves of the agency (the ones made
// keep theirs): its admin and managers set the steps, or go back to the
// platform's default with none.
const CancellationPolicyCard: FC<CancellationPolicyCardProps> = ({ policy, canEdit, onSaved }) => {
  const { t } = useTranslation("payments");
  const [form] = Form.useForm<{ tiers: CancellationTier[] }>();
  const [platform, setPlatform] = useState<CancellationTier[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    paymentSettings()
      .cancellationPolicy()
      .then((response) => {
        if (response.ok) setPlatform(response.value ?? []);
      });
  }, []);

  useEffect(() => {
    form.setFieldsValue({ tiers: policy ?? [] });
  }, [policy, form]);

  const save = async (tiers: CancellationTier[]) => {
    setSaving(true);
    const response = await agency().setCancellationPolicy(tiers);
    setSaving(false);
    if (!response.ok) {
      showApiErrors(form, response);
      return;
    }
    message.success(t("policy.saved"));
    onSaved(response.value!);
  };

  return (
    <Card className="m-10" title={t("policy.title")}>
      <Typography.Paragraph type="secondary">{t("policy.hint")}</Typography.Paragraph>
      <CancellationPolicyView policy={policy ?? platform} isDefault={!policy} />
      {canEdit && (
        <Form
          form={form}
          layout="vertical"
          className="policy-form"
          onFinish={(values) => save(values.tiers ?? [])}
        >
          <Form.List name="tiers">
            {(fields, { add, remove }) => (
              <>
                {fields.map((field, idx) => (
                  <Space key={field.key} align="start" wrap className="policy-tier">
                    <Form.Item
                      name={[field.name, "daysBefore"]}
                      label={t("policy.daysBefore")}
                      rules={[{ required: true, message: t("policy.daysBeforeRequired") }]}
                    >
                      <InputNumber min={0} max={365} precision={0} />
                    </Form.Item>
                    <Form.Item
                      name={[field.name, "refundPercent"]}
                      label={t("policy.refundPercent")}
                      rules={[{ required: true, message: t("policy.refundPercentRequired") }]}
                    >
                      <InputNumber min={0} max={100} precision={2} suffix="%" />
                    </Form.Item>
                    <Button
                      type="text"
                      danger
                      className="policy-remove"
                      icon={<DeleteOutlined />}
                      aria-label={t("policy.removeTier", { number: idx + 1 })}
                      onClick={() => remove(field.name)}
                    />
                  </Space>
                ))}
                <Form.Item>
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={() => add({ daysBefore: 7, refundPercent: 100 })}
                  >
                    {t("policy.addTier")}
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>
          <Space wrap>
            <Button type="primary" htmlType="submit" loading={saving}>
              {t("policy.save")}
            </Button>
            {policy && (
              <Popconfirm title={t("policy.useDefaultConfirm")} onConfirm={() => save([])}>
                <Button>{t("policy.useDefault")}</Button>
              </Popconfirm>
            )}
          </Space>
        </Form>
      )}
    </Card>
  );
};

export default CancellationPolicyCard;
