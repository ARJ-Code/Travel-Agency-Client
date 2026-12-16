import { useContext, useEffect, useState } from "react";
import { Button, Card, Form, Input, Typography, message } from "antd";
import { useTranslation } from "react-i18next";
import { touristProfile } from "../../api/tourist";
import { TouristProfile, TouristProfileForm } from "../../types/tourist";
import { UserTouristContext } from "../../types/auth";
import { UserContext } from "../../context/UserContext";
import { showApiErrors } from "../../common/apiErrors";
import IdentityFields from "../../common/IdentityFields";
import MySpin from "../../layout/MySpin";
import TravelersTourist from "./TravelersTourist";
import PaymentMethodsTourist from "./PaymentMethodsTourist";

// The data of the logged tourist (a new email asks for the password and ends
// the other sessions; the answer brings the new token of this one), the
// travelers they saved and their saved payment methods.
const ProfileTourist = () => {
  const { t } = useTranslation("profile");
  const { user, login } = useContext(UserContext);
  const [form] = Form.useForm<TouristProfileForm>();
  const [profile, setProfile] = useState<TouristProfile>();
  const [saving, setSaving] = useState(false);
  const email = Form.useWatch("email", form);

  useEffect(() => {
    touristProfile()
      .get()
      .then((response) => {
        if (!response.ok) {
          message.error(response.message);
          return;
        }
        setProfile(response.value);
        form.setFieldsValue({
          name: response.value!.name,
          email: response.value!.email,
          userIdentity: response.value!.userIdentity,
        });
      });
  }, [form]);

  const newEmail = !!profile && !!email && email !== profile.email;

  const save = async (values: TouristProfileForm) => {
    setSaving(true);
    const response = await touristProfile().update({
      name: values.name,
      email: values.email,
      userIdentity: {
        name: values.userIdentity.name,
        identityDocument: values.userIdentity.identityDocument,
        nationality: values.userIdentity.nationality,
      },
      currentPassword: newEmail ? values.currentPassword : undefined,
    });
    setSaving(false);

    if (!response.ok) {
      showApiErrors(form, response);
      return;
    }

    const value = response.value!;
    setProfile(value);
    form.setFieldValue("currentPassword", undefined);
    // the session keeps going with the new token (the old ones end with a new email)
    login({
      ...(user as UserTouristContext),
      name: value.name,
      token: value.token!,
      userIdentity: value.userIdentity,
    } as UserTouristContext);
    message.success(t("profile.saved"));
  };

  if (!profile) return <MySpin loading />;

  return (
    <>
      <div className="m-5">
        <div className="app-header">
          <Typography.Title>{t("profile.title")}</Typography.Title>
        </div>
        <Card className="m-10">
          <Form
            layout="vertical"
            form={form}
            onFinish={save}
            className="form-grid"
            requiredMark="optional"
          >
            <Form.Item
              name="name"
              label={t("profile.name")}
              rules={[{ required: true, message: t("profile.nameRequired") }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="email"
              label={t("profile.email")}
              rules={[{ required: true, type: "email", message: t("profile.emailRequired") }]}
            >
              <Input />
            </Form.Item>
            <div className="span-2">
              <Typography.Text strong>{t("profile.identity")}</Typography.Text>
              <IdentityFields path={["userIdentity"]} />
            </div>
            {newEmail && (
              <Form.Item
                name="currentPassword"
                label={t("profile.currentPassword")}
                extra={t("profile.newEmailHelp")}
                rules={[{ required: true, message: t("profile.currentPasswordRequired") }]}
              >
                <Input.Password />
              </Form.Item>
            )}
            <Form.Item className="span-2">
              <Button type="primary" htmlType="submit" loading={saving}>
                {t("profile.save")}
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
      <TravelersTourist />
      <PaymentMethodsTourist />
    </>
  );
};

export default ProfileTourist;
