import { Form, Input, Segmented } from "antd";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

// the password twice; the API asks for at least 6 characters
export const PasswordFields = () => {
  const { t } = useTranslation("auth");

  return (
    <>
      <Form.Item
        name="password"
        label={t("password.label")}
        hasFeedback
        rules={[
          { required: true, message: t("password.choose") },
          { min: 6, message: t("password.length") },
        ]}
      >
        <Input.Password autoComplete="new-password" placeholder={t("password.placeholder")} />
      </Form.Item>
      <Form.Item
        name="confirm"
        label={t("password.repeat")}
        dependencies={["password"]}
        hasFeedback
        rules={[
          { required: true, message: t("password.repeat") },
          ({ getFieldValue }) => ({
            validator(_, value: string) {
              return !value || getFieldValue("password") === value
                ? Promise.resolve()
                : Promise.reject(new Error(t("password.mismatch")));
            },
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
    </>
  );
};

// who is creating the account: a traveler or an agency
export const AccountKind = ({ value }: { value: "tourist" | "agency" }) => {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();

  return (
    <Segmented
      block
      className="auth-kind"
      value={value}
      onChange={(v) => navigate(`/auth/register/${v}`)}
      options={[
        { value: "tourist", label: t("accountKind.tourist") },
        { value: "agency", label: t("accountKind.agency") },
      ]}
    />
  );
};
