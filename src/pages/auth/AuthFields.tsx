import { Form, Input, Segmented } from "antd";
import { useNavigate } from "react-router";

// the password twice; the API asks for at least 6 characters
export const PasswordFields = () => (
  <>
    <Form.Item
      name="password"
      label="Password"
      hasFeedback
      rules={[
        { required: true, message: "Choose a password" },
        { min: 6, message: "The password must have at least 6 characters" },
      ]}
    >
      <Input.Password autoComplete="new-password" placeholder="At least 6 characters" />
    </Form.Item>
    <Form.Item
      name="confirm"
      label="Repeat the password"
      dependencies={["password"]}
      hasFeedback
      rules={[
        { required: true, message: "Repeat the password" },
        ({ getFieldValue }) => ({
          validator(_, value: string) {
            return !value || getFieldValue("password") === value
              ? Promise.resolve()
              : Promise.reject(new Error("The passwords do not match"));
          },
        }),
      ]}
    >
      <Input.Password autoComplete="new-password" />
    </Form.Item>
  </>
);

// who is creating the account: a traveler or an agency
export const AccountKind = ({ value }: { value: "tourist" | "agency" }) => {
  const navigate = useNavigate();

  return (
    <Segmented
      block
      className="auth-kind"
      value={value}
      onChange={(v) => navigate(`/auth/register/${v}`)}
      options={[
        { value: "tourist", label: "I am traveling" },
        { value: "agency", label: "I run an agency" },
      ]}
    />
  );
};
