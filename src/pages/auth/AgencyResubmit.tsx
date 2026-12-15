import { FC, useEffect } from "react";
import { Form, Input, Typography } from "antd";
import { useTranslation } from "react-i18next";
import FormModal from "../../common/FormModal";
import AgencyDocumentsUpload from "../../common/agency/AgencyDocumentsUpload";
import { authService } from "../../api/auth";
import { AgencyRegistration, UploadedAgencyDocument } from "../../types/agency";
import { LoginForm } from "../../types/auth";

interface ResubmitValues extends LoginForm {
  documents: UploadedAgencyDocument[];
}

export interface AgencyResubmitProps {
  open: boolean;
  // the credentials typed at the login, to start with them
  credentials?: Partial<LoginForm>;
  onCancel: () => void;
  onSent: (registration: AgencyRegistration) => void;
}

// A rejected agency sends new documents with the credentials of its admin,
// and waits for the approval again.
const AgencyResubmit: FC<AgencyResubmitProps> = ({ open, credentials, onCancel, onSent }) => {
  const { t } = useTranslation("auth");
  const [form] = Form.useForm<ResubmitValues>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue({ ...credentials, documents: [] });
  }, [open, credentials, form]);

  return (
    <FormModal
      open={open}
      title={t("resubmit.title")}
      form={form}
      okText={t("resubmit.submit")}
      onCancel={onCancel}
      onFinish={async ({ email, password, documents }) => {
        const response = await authService().resubmitAgency({
          email,
          password,
          documentIds: documents.map((x) => x.id),
        });
        if (response.ok && response.value) onSent(response.value);
        return response;
      }}
    >
      <Typography.Paragraph type="secondary" className="span-2">
        {t("resubmit.hint")}
      </Typography.Paragraph>
      <Form.Item
        name="email"
        label={t("fields.email")}
        rules={[
          { required: true, message: t("fields.introduceEmail") },
          { type: "email", message: t("fields.invalidEmail") },
        ]}
      >
        <Input autoComplete="email" />
      </Form.Item>
      <Form.Item
        name="password"
        label={t("password.label")}
        rules={[{ required: true, message: t("login.introducePassword") }]}
      >
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      <Form.Item
        name="documents"
        label={t("resubmit.documents")}
        className="span-2"
        rules={[
          {
            validator: (_, value?: UploadedAgencyDocument[]) =>
              value && value.length > 0
                ? Promise.resolve()
                : Promise.reject(new Error(t("resubmit.needDocuments"))),
          },
        ]}
      >
        <AgencyDocumentsUpload />
      </Form.Item>
    </FormModal>
  );
};

export default AgencyResubmit;
