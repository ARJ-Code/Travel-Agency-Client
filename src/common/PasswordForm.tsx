import { FC, useEffect } from "react";
import { Form, Input } from "antd";
import { useTranslation } from "react-i18next";
import { ApiResponse } from "../types/api";
import FormModal from "./FormModal";

interface PasswordFormValues {
  password: string;
  confirm: string;
}

export interface PasswordFormProps {
  // the name of the user, null when closed
  name: string | null;
  onCancel: () => void;
  onOk: (password: string) => Promise<ApiResponse<unknown>>;
}

// a new password for a user, set by a user of the app or the admin of its
// agency: their sessions end
const PasswordForm: FC<PasswordFormProps> = ({ name, onCancel, onOk }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<PasswordFormValues>();

  useEffect(() => {
    if (name !== null) form.resetFields();
  }, [name, form]);

  return (
    <FormModal
      open={name !== null}
      title={t("accounts.passwordTitle", { name: name ?? "" })}
      form={form}
      onCancel={onCancel}
      onFinish={(values) => onOk(values.password)}
    >
      <Form.Item
        name="password"
        label={t("usersForm.password")}
        extra={t("accounts.passwordEndsSessions")}
        rules={[
          { required: true, message: t("usersForm.introducePassword") },
          { min: 6, message: t("usersForm.passwordLength") },
        ]}
      >
        <Input.Password placeholder={t("usersForm.passwordPlaceholder")} />
      </Form.Item>
      <Form.Item
        name="confirm"
        label={t("accounts.confirmPassword")}
        dependencies={["password"]}
        rules={[
          { required: true, message: t("accounts.confirmPassword") },
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || getFieldValue("password") === value
                ? Promise.resolve()
                : Promise.reject(new Error(t("accounts.passwordsDiffer"))),
          }),
        ]}
      >
        <Input.Password />
      </Form.Item>
    </FormModal>
  );
};

export default PasswordForm;
