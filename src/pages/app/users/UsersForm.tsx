import { FC, useEffect } from "react";
import { Form, Input } from "antd";
import { UserSystemFormType } from "../../../types/auth";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { useTranslation } from "react-i18next";

export interface UserSystemFormData {
  name: string;
  email: string;
  password: string;
}

// only creates: the users of the system are not edited
export type UserSystemFormProps = EntityFormProps<
  UserSystemFormType,
  UserSystemFormData
>;

const UserForm: FC<UserSystemFormProps> = ({ onOk, onCancel, open }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<UserSystemFormData>();

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  return (
    <FormModal
      open={open}
      title={t("usersForm.new")}
      form={form}
      onCancel={onCancel}
      okText={t("usersForm.create")}
      onFinish={(values) =>
        onOk({
          name: values.name,
          email: values.email,
          password: values.password,
        })
      }
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input placeholder="Jane Doe" />
      </Form.Item>
      <Form.Item
        name="email"
        label={t("usersForm.email")}
        rules={[
          {
            required: true,
            message: t("usersForm.introduceEmail"),
            type: "email",
          },
        ]}
      >
        <Input placeholder="jane@example.com" />
      </Form.Item>
      <Form.Item
        name="password"
        label={t("usersForm.password")}
        className="span-2"
        rules={[
          { required: true, message: t("usersForm.introducePassword") },
          {
            validator(_, value: string) {
              if (value && value.length < 6)
                return Promise.reject(
                  new Error(t("usersForm.passwordLength"))
                );
              return Promise.resolve();
            },
          },
        ]}
      >
        <Input.Password placeholder={t("usersForm.passwordPlaceholder")} />
      </Form.Item>
    </FormModal>
  );
};

export default UserForm;
