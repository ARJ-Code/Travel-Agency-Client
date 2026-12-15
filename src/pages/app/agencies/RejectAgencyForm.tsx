import { FC, useEffect } from "react";
import { Form, Input } from "antd";
import { useTranslation } from "react-i18next";
import FormModal from "../../../common/FormModal";
import { ApiResponse } from "../../../types/api";

// why an agency is rejected: its users read it when they try to log in
const RejectAgencyForm: FC<{
  // the agency being rejected, null when closed
  name: string | null;
  onCancel: () => void;
  onOk: (reason: string) => Promise<ApiResponse<unknown>>;
}> = ({ name, onCancel, onOk }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<{ reason: string }>();

  useEffect(() => {
    if (name) form.resetFields();
  }, [name, form]);

  return (
    <FormModal
      open={!!name}
      title={t("agencies.rejectTitle", { name: name ?? "" })}
      form={form}
      okText={t("agencies.reject")}
      onCancel={onCancel}
      onFinish={(values) => onOk(values.reason.trim())}
    >
      <Form.Item
        name="reason"
        label={t("agencies.reason")}
        className="span-2"
        extra={t("agencies.reasonHint")}
        rules={[
          { required: true, whitespace: true, message: t("agencies.introduceReason") },
          { max: 1000, message: t("agencies.reasonLength") },
        ]}
      >
        <Input.TextArea rows={4} showCount maxLength={1000} />
      </Form.Item>
    </FormModal>
  );
};

export default RejectAgencyForm;
