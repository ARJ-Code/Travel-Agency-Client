import { FC, useEffect } from "react";
import { Form, Input } from "antd";
import { UserSystemFormType } from "../../../types/auth";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

export interface UserSystemFormData {
  name: string;
  email: string;
  password: string;
  role: string;
}

// only creates: the users of the system are not edited
export type UserSystemFormProps = EntityFormProps<
  UserSystemFormType,
  UserSystemFormData
>;

const UserForm: FC<UserSystemFormProps> = ({ onOk, onCancel, open }) => {
  const [form] = Form.useForm<UserSystemFormData>();

  useEffect(() => {
    if (open) form.resetFields();
  }, [open, form]);

  return (
    <FormModal
      open={open}
      title="New user"
      form={form}
      onCancel={onCancel}
      okText="Create user"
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
        <Input placeholder="Jane Doe" />
      </Form.Item>
      <Form.Item
        name="email"
        label="Email"
        rules={[
          {
            required: true,
            message: "Introduce the email",
            type: "email",
          },
        ]}
      >
        <Input placeholder="jane@example.com" />
      </Form.Item>
      <Form.Item
        name="password"
        label="Password"
        className="span-2"
        rules={[
          { required: true, message: "Introduce the password" },
          {
            validator(_, value: string) {
              if (value && value.length < 6)
                return Promise.reject(
                  new Error("The password must have at least 6 characters")
                );
              return Promise.resolve();
            },
          },
        ]}
      >
        <Input.Password placeholder="At least 6 characters" />
      </Form.Item>
    </FormModal>
  );
};

export default UserForm;
