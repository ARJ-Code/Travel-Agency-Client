import { Form, Input, Button, Typography } from "antd";
import AuthHeader from "./AuthHeader";
import { AccountKind, PasswordFields } from "./AuthFields";
import { useContext, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { authService } from "../../api/auth";
import { Link, useNavigate } from "react-router";
import { showApiErrors } from "../../common/apiErrors";
import { UserIdentityForm } from "../../types/auth";

// the identity is nested as the API names it, so its errors land on the fields
interface TouristRegisterData {
  email: string;
  name: string;
  password: string;
  confirm: string;
  userIdentity: Omit<UserIdentityForm, "name">;
}

const TouristRegister = () => {
  const { login } = useContext(UserContext);
  const { registerTourist } = authService();
  const navigate = useNavigate();
  const [form] = Form.useForm<TouristRegisterData>();

  const [loading, setLoading] = useState<boolean>(false);

  const onFinish = (values: TouristRegisterData) => {
    setLoading(true);
    registerTourist({
      email: values.email,
      name: values.name,
      password: values.password,
      confirm: values.confirm,
      userIdentity: { ...values.userIdentity, name: values.name },
    })
      .then((response) => {
        if (response.ok) {
          login(response.value!);
          navigate("/");
        } else showApiErrors(form, response);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-box auth-box-wide">
      <AuthHeader />
      <AccountKind value="tourist" />

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        scrollToFirstError
      >
        <fieldset className="auth-section">
          <legend>Your account</legend>
          <Form.Item
            name="name"
            label="Full name"
            rules={[{ required: true, message: "Introduce your name" }]}
          >
            <Input autoComplete="name" placeholder="Ana García" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Introduce your email" },
              { type: "email", message: "That is not a valid email" },
            ]}
          >
            <Input autoComplete="email" placeholder="you@mail.com" />
          </Form.Item>
          <div className="auth-pair">
            <PasswordFields />
          </div>
        </fieldset>

        <fieldset className="auth-section">
          <legend>Your document</legend>
          <Typography.Paragraph type="secondary" className="auth-hint">
            Agencies need it for your reserves. You can reserve for other
            people later.
          </Typography.Paragraph>
          <div className="auth-pair">
            <Form.Item
              name={["userIdentity", "identityDocument"]}
              label="Identity document or passport"
              rules={[{ required: true, message: "Introduce your document" }]}
            >
              <Input placeholder="85010112345" />
            </Form.Item>
            <Form.Item
              name={["userIdentity", "nationality"]}
              label="Nationality"
              rules={[
                { required: true, message: "Introduce your nationality" },
              ]}
            >
              <Input autoComplete="country-name" placeholder="Cuban" />
            </Form.Item>
          </div>
        </fieldset>

        <Button
          htmlType="submit"
          type="primary"
          size="large"
          block
          loading={loading}
        >
          Create account
        </Button>
      </Form>

      <div className="auth-links">
        <span>
          <Typography.Text type="secondary">
            Already have an account?
          </Typography.Text>{" "}
          <Link to="/auth/login">Log in</Link>
        </span>
      </div>
    </div>
  );
};

export default TouristRegister;
