import { FC, useEffect } from "react";
import { Form, Input, Select } from "antd";
import { useTranslation } from "react-i18next";
import { UserAgencyEditForm, UserAgencyFormType } from "../../../types/auth";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

export interface UserAgencyFormData {
  name: string;
  email: string;
  password?: string;
  role: string;
}

// creates a user (with its password) or, with values, edits one (the password
// is set apart)
export type UserAgencyFormProps = EntityFormProps<
  UserAgencyFormType | UserAgencyEditForm,
  UserAgencyFormData
>;

const UserAgencyForm: FC<UserAgencyFormProps> = ({
  onCancel,
  values,
  open,
  onOk,
}) => {
  const { t } = useTranslation("agency");
  const [form] = Form.useForm<UserAgencyFormData>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (values) form.setFieldsValue(values);
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? t("userForm.editTitle") : t("userForm.newTitle")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("form.saveChanges") : t("userForm.create")}
      onFinish={(form) =>
        onOk(
          values
            ? { name: form.name, email: form.email, role: form.role }
            : { name: form.name, email: form.email, password: form.password!, role: form.role }
        )
      }
    >
      <Form.Item
        name="name"
        label={t("userForm.name")}
        rules={[{ required: true, message: t("userForm.nameRequired") }]}
      >
        <Input placeholder={t("userForm.namePlaceholder")} />
      </Form.Item>

      <Form.Item
        name="email"
        label={t("userForm.email")}
        rules={[
          { required: true, message: t("userForm.emailRequired"), type: "email" },
        ]}
      >
        <Input placeholder={t("userForm.emailPlaceholder")} />
      </Form.Item>

      {!values && (
        <Form.Item
          name="password"
          label={t("userForm.password")}
          rules={[
            { required: true, message: t("userForm.passwordRequired") },
            {
              min: 6,
              message: t("userForm.passwordMin"),
            },
          ]}
        >
          <Input.Password placeholder={t("userForm.passwordPlaceholder")} />
        </Form.Item>
      )}

      <Form.Item
        name="role"
        label={t("userForm.role")}
        rules={[{ required: true, message: t("userForm.roleRequired") }]}
      >
        <Select
          placeholder={t("userForm.rolePlaceholder")}
          options={[
            { value: "ManagerAgency", label: t("userForm.manager") },
            { value: "EmployeeAgency", label: t("userForm.employee") },
          ]}
        />
      </Form.Item>
    </FormModal>
  );
};

export default UserAgencyForm;
