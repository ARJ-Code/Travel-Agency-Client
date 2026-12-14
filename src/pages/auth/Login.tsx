import {
  Form,
  Input,
  Button,
  Typography,
  message,
} from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import AuthHeader from "./AuthHeader";
import { LoginForm, User } from "../../types/auth";
import { UserContext } from "../../context/UserProvider";
import { useContext, useState } from "react";
import { authService } from "../../api/auth";
import { ApiResponse } from "../../types/api";
import { Link, useNavigate } from "react-router";
import MySpin from "../../layout/MySpin";

const Login = () => {
  const { login } = useContext(UserContext);
  const { login: loginApi } = authService();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(false);

  const onFinish = (values: LoginForm) => {
    setLoading(true);
    loginApi(values)
      .then((response: ApiResponse<User>) => {
        if (response.ok) {
          login(response.value!);

          navigate("/");
        } else message.error(response.message);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-box">
      <MySpin loading={loading} />
      <AuthHeader />

      <Form className="m-5" onFinish={onFinish}>
        <Form.Item
          name="email"
          rules={[
            {
              required: true,
              message: "Please introduce your email",
              type: "email",
            },
          ]}
        >
          <Input prefix={<UserOutlined />} placeholder="Introduce your email" />
        </Form.Item>
        <Form.Item
          name="password"
          rules={[
            { required: true, message: "Please introduce your password" },
          ]}
        >
          <Input
            prefix={<LockOutlined />}
            type="password"
            placeholder="Introduce your password"
          />
        </Form.Item>
        <Form.Item>
          <div className="center-content">
            <Button
              htmlType="submit"
              type="primary"
              className="auth-btn"
              disabled={loading}
            >
              Login
            </Button>
          </div>
        </Form.Item>
      </Form>

      <div className="auth-links">
        <Typography.Text>Do not have account?</Typography.Text>
        <Link to="/auth/register/tourist">Create Tourist Account.</Link>
        <Link to="/auth/register/agency">Create Agency Account.</Link>
        <Link to="/">Continue without an account</Link>
      </div>
    </div>
  );
};

export default Login;
