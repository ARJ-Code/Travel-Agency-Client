import { Form, Input, Button, Typography, InputNumber } from "antd";
import AuthHeader from "./AuthHeader";
import { AccountKind, PasswordFields } from "./AuthFields";
import { AgencyRegisterForm, User } from "../../types/auth";
import { useContext, useState } from "react";
import { UserContext } from "../../context/UserContext";
import { authService } from "../../api/auth";
import { ApiResponse } from "../../types/api";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { showApiErrors } from "../../common/apiErrors";

const AgencyRegister = () => {
  const { t } = useTranslation("auth");
  const { login } = useContext(UserContext);
  const { registerAgency } = authService();
  const navigate = useNavigate();
  const [form] = Form.useForm<AgencyRegisterForm>();

  const [loading, setLoading] = useState<boolean>(false);

  const onFinish = (values: AgencyRegisterForm) => {
    setLoading(true);
    registerAgency(values)
      .then((response: ApiResponse<User>) => {
        if (response.ok) {
          login(response.value!);
          navigate("/agency/ticket");
        } else showApiErrors(form, response);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="auth-box auth-box-wide">
      <AuthHeader />
      <AccountKind value="agency" />

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        scrollToFirstError
      >
        <fieldset className="auth-section">
          <legend>{t("agencyRegister.agency")}</legend>
          <Form.Item
            name="nameAgency"
            label={t("agencyRegister.nameAgency")}
            rules={[
              { required: true, message: t("agencyRegister.introduceNameAgency") },
            ]}
          >
            <Input autoComplete="organization" placeholder="Caribe Tours" />
          </Form.Item>
          <div className="auth-pair">
            <Form.Item
              name="address"
              label={t("agencyRegister.address")}
              rules={[
                { required: true, message: t("agencyRegister.introduceAddress") },
                {
                  max: 300,
                  message: t("agencyRegister.addressLength"),
                },
              ]}
            >
              <Input
                autoComplete="street-address"
                placeholder={t("agencyRegister.addressPlaceholder")}
              />
            </Form.Item>
            <Form.Item
              name="faxNumber"
              label={t("agencyRegister.faxNumber")}
              rules={[
                { required: true, message: t("agencyRegister.introduceFaxNumber") },
                {
                  type: "number",
                  min: 1,
                  message: t("agencyRegister.faxNumberMin"),
                },
              ]}
            >
              <InputNumber
                placeholder="78327000"
                min={1}
                precision={0}
                controls={false}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </div>
        </fieldset>

        <fieldset className="auth-section">
          <legend>{t("agencyRegister.account")}</legend>
          <Typography.Paragraph type="secondary" className="auth-hint">
            {t("agencyRegister.adminHint")}
          </Typography.Paragraph>
          <div className="auth-pair">
            <Form.Item
              name="name"
              label={t("fields.name")}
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
              <Input autoComplete="email" placeholder={t("agencyRegister.emailPlaceholder")} />
            </Form.Item>
            <PasswordFields />
          </div>
        </fieldset>

        <Button
          htmlType="submit"
          type="primary"
          size="large"
          block
          loading={loading}
        >
          {t("agencyRegister.submit")}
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

export default AgencyRegister;
