import { Form, Input, Button, Typography } from "antd";
import AuthHeader from "./AuthHeader";
import { LoginForm, User } from "../../types/auth";
import { UserContext } from "../../context/UserContext";
import { useContext, useState } from "react";
import { authService } from "../../api/auth";
import { ApiResponse } from "../../types/api";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { showApiErrors } from "../../common/apiErrors";

const Login = () => {
  const { t } = useTranslation("auth");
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
        {t("login.intro")}
      </Typography.Paragraph>

      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
        <Form.Item
          name="email"
          label={t("fields.email")}
          rules={[
            { required: true, message: t("fields.introduceEmail") },
            { type: "email", message: t("fields.invalidEmail") },
          ]}
        >
          <Input
            autoComplete="email"
            placeholder={t("fields.emailPlaceholder")}
            size="large"
          />
        </Form.Item>
        <Form.Item
          name="password"
          label={t("password.label")}
          rules={[{ required: true, message: t("login.introducePassword") }]}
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
          {t("login.submit")}
        </Button>
      </Form>

      <div className="auth-links">
        <Typography.Text type="secondary">{t("login.noAccount")}</Typography.Text>
        <span>
          <Link to="/auth/register/tourist">{t("login.createTourist")}</Link>{" "}
          {t("login.or")}{" "}
          <Link to="/auth/register/agency">{t("login.registerAgency")}</Link>
        </span>
        <Link to="/">{t("login.continue")}</Link>
      </div>
    </div>
  );
};

export default Login;
