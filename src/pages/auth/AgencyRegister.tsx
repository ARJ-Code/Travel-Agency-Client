import { Form, Input, Button, Typography } from "antd";
import AuthHeader from "./AuthHeader";
import { AccountKind, PasswordFields } from "./AuthFields";
import { AgencyRegisterForm } from "../../types/auth";
import { AgencyRegistration, UploadedAgencyDocument } from "../../types/agency";
import { useState } from "react";
import { authService } from "../../api/auth";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { showApiErrors } from "../../common/apiErrors";
import AgencyProfileFields from "../../common/agency/AgencyProfileFields";
import AgencyDocumentsUpload from "../../common/agency/AgencyDocumentsUpload";
import AgencyFeeNotice from "./AgencyFeeNotice";
import AgencyPending from "./AgencyPending";

type AgencyRegisterValues = Omit<AgencyRegisterForm, "documentIds"> & {
  confirm: string;
  documents?: UploadedAgencyDocument[];
};

// The registration of an agency: its profile, the documents for the approval
// and its admin. It does not log in: the platform reviews the agency first.
const AgencyRegister = () => {
  const { t } = useTranslation("auth");
  const { registerAgency } = authService();
  const [form] = Form.useForm<AgencyRegisterValues>();

  const [loading, setLoading] = useState<boolean>(false);
  const [registration, setRegistration] = useState<AgencyRegistration>();

  const onFinish = (values: AgencyRegisterValues) => {
    setLoading(true);
    registerAgency({
      email: values.email,
      password: values.password,
      name: values.name,
      nameAgency: values.nameAgency,
      legalName: values.legalName,
      taxId: values.taxId,
      country: values.country,
      address: values.address,
      phone: values.phone,
      contactEmail: values.contactEmail,
      website: values.website || undefined,
      description: values.description || undefined,
      faxNumber: values.faxNumber ?? undefined,
      logoId: values.logoId ?? undefined,
      documentIds: values.documents?.map((x) => x.id) ?? [],
    })
      .then((response) => {
        if (response.ok) setRegistration(response.value);
        else showApiErrors(form, response);
      })
      .finally(() => setLoading(false));
  };

  if (registration)
    return (
      <div className="auth-box auth-box-wide">
        <AuthHeader />
        <AgencyPending registration={registration} />
      </div>
    );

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
          <div className="auth-pair">
            <AgencyProfileFields nameField="nameAgency" />
          </div>
        </fieldset>

        <fieldset className="auth-section">
          <legend>{t("agencyRegister.documents")}</legend>
          <Typography.Paragraph type="secondary" className="auth-hint">
            {t("agencyRegister.documentsHint")}
          </Typography.Paragraph>
          <Form.Item name="documents">
            <AgencyDocumentsUpload />
          </Form.Item>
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

        <AgencyFeeNotice />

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
