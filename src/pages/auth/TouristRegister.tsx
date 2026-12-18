import { Form, Input, Button, Typography } from "antd";
import AuthHeader from "./AuthHeader";
import { AccountKind, PasswordFields } from "./AuthFields";
import { useContext, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { authService } from "../../api/auth";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { showApiErrors } from "../../common/apiErrors";
import { UserIdentityForm } from "../../types/auth";
import CountrySelect from "../../common/CountrySelect";

// the identity is nested as the API names it, so its errors land on the fields
interface TouristRegisterData {
  email: string;
  name: string;
  password: string;
  confirm: string;
  userIdentity: Omit<UserIdentityForm, "name">;
}

const TouristRegister = () => {
  const { t } = useTranslation("auth");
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
          <legend>{t("touristRegister.account")}</legend>
          <Form.Item
            name="name"
            label={t("touristRegister.fullName")}
            rules={[{ required: true, message: t("fields.introduceName") }]}
          >
            <Input autoComplete="name" placeholder="Ana García" />
          </Form.Item>
          <Form.Item
            name="email"
            label={t("fields.email")}
            rules={[
              { required: true, message: t("fields.introduceEmail") },
              { type: "email", message: t("fields.invalidEmail") },
            ]}
          >
            <Input autoComplete="email" placeholder={t("fields.emailPlaceholder")} />
          </Form.Item>
          <div className="auth-pair">
            <PasswordFields />
          </div>
        </fieldset>

        <fieldset className="auth-section">
          <legend>{t("touristRegister.document")}</legend>
          <Typography.Paragraph type="secondary" className="auth-hint">
            {t("touristRegister.documentHint")}
          </Typography.Paragraph>
          <div className="auth-pair">
            <Form.Item
              name={["userIdentity", "identityDocument"]}
              label={t("touristRegister.identityDocument")}
              rules={[{ required: true, message: t("touristRegister.introduceDocument") }]}
            >
              <Input placeholder="85010112345" />
            </Form.Item>
            <Form.Item
              name={["userIdentity", "nationalityCode"]}
              label={t("touristRegister.nationality")}
              rules={[
                { required: true, message: t("touristRegister.introduceNationality") },
              ]}
            >
              <CountrySelect placeholder={t("touristRegister.nationalityPlaceholder")} />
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
          {t("touristRegister.submit")}
        </Button>
      </Form>

      <div className="auth-links">
        <span>
          <Typography.Text type="secondary">
            {t("fields.haveAccount")}
          </Typography.Text>{" "}
          <Link to="/auth/login">{t("fields.logIn")}</Link>
        </span>
      </div>
    </div>
  );
};

export default TouristRegister;
