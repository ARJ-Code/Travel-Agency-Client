import { FC, useEffect } from "react";
import { Form, Input, Select } from "antd";
import { UserAgencyFormType } from "../../../types/auth";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

export interface UserAgencyFormData {
  name: string;
  email: string;
  password: string;
  role: string;
}

export type UserAgencyFormProps = EntityFormProps<
  UserAgencyFormType,
  UserAgencyFormData
>;

const UserAgencyForm: FC<UserAgencyFormProps> = ({
  onCancel,
  values,
  open,
  onOk,
}) => {
  const [form] = Form.useForm<UserAgencyFormData>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (values) form.setFieldsValue(values);
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? "Edit user" : "New user"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create user"}
      onFinish={(values) =>
        onOk({
          name: values.name,
          email: values.email,
          password: values.password,
          role: values.role,
        })
      }
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Ana Pérez" />
      </Form.Item>

      <Form.Item
        name="email"
        label="Email"
        rules={[
          { required: true, message: "Introduce the email", type: "email" },
        ]}
      >
        <Input placeholder="ana@agency.com" />
      </Form.Item>

      <Form.Item
        name="password"
        label="Password"
        rules={[
          { required: true, message: "Introduce the password" },
          {
            min: 6,
            message: "The password must have at least 6 characters",
          },
        ]}
      >
        <Input.Password placeholder="At least 6 characters" />
      </Form.Item>

      <Form.Item
        name="role"
        label="Role"
        rules={[{ required: true, message: "Select the role" }]}
      >
        <Select
          placeholder="Manager or employee"
          options={[
            { value: "ManagerAgency", label: "Manager" },
            { value: "EmployeeAgency", label: "Employee" },
          ]}
        />
      </Form.Item>
    </FormModal>
  );
};

export default UserAgencyForm;
