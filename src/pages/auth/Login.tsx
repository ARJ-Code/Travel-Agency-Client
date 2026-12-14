import { Form, Input, Button, Typography } from "antd";
import AuthHeader from "./AuthHeader";
import { LoginForm, User } from "../../types/auth";
import { UserContext } from "../../context/UserContext";
import { useContext, useState } from "react";
import { authService } from "../../api/auth";
import { ApiResponse } from "../../types/api";
import { Link, useNavigate } from "react-router";
import { showApiErrors } from "../../common/apiErrors";

const Login = () => {
  const { login } = useContext(UserContext);
  const { login: loginApi } = authService();
  const navigate = useNavigate();
  const [form] = Form.useForm<LoginForm>();

  const [loading, setLoading] = useState<boolean>(false);

  const onFinish = (values: LoginForm) => {
    setLoading(true);
    loginApi(values)
      .then((response: ApiResponse<User>) => {
        if (response.ok) {
          login(response.value!);
          navigate("/");
        } else showApiErrors(form, response);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-box">
      <AuthHeader />
      <Typography.Paragraph type="secondary" className="auth-intro">
        Log in to reserve offers or to manage your agency.
      </Typography.Paragraph>

      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Introduce your email" },
            { type: "email", message: "That is not a valid email" },
          ]}
        >
          <Input
            autoComplete="email"
            placeholder="you@mail.com"
            size="large"
          />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Introduce your password" }]}
        >
          <Input.Password autoComplete="current-password" size="large" />
        </Form.Item>
        <Button
          htmlType="submit"
          type="primary"
          size="large"
          block
          loading={loading}
        >
          Login
        </Button>
      </Form>

      <div className="auth-links">
        <Typography.Text type="secondary">Do not have an account?</Typography.Text>
        <span>
          <Link to="/auth/register/tourist">Create one to travel</Link> or{" "}
          <Link to="/auth/register/agency">register your agency</Link>
        </span>
        <Link to="/">Continue without an account</Link>
      </div>
    </div>
  );
};

export default Login;
