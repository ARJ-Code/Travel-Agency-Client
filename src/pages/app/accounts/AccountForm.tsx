import { FC, useEffect } from "react";
import { Card, Form, Input, Select } from "antd";
import { useTranslation } from "react-i18next";
import { AdminUser, AdminUserForm } from "../../../types/admin";
import { ApiResponse } from "../../../types/api";
import { Roles } from "../../../types/auth";
import FormModal from "../../../common/FormModal";
import IdentityFields from "../../../common/IdentityFields";
import { roleLabel } from "../../../common/accounts";

export interface AccountFormProps {
  account?: AdminUser;
  onCancel: () => void;
  onOk: (form: AdminUserForm) => Promise<ApiResponse<unknown>>;
}

// the managers and employees of an agency change between these roles; the
// admin of the agency and the other users keep theirs
const agencyRoles = [Roles.ManagerAgency, Roles.EmployeeAgency];

// Edits a user of the platform from the panel of the app: name and email,
// the role of a manager or employee of an agency, the identity of a tourist.
const AccountForm: FC<AccountFormProps> = ({ account, onCancel, onOk }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<AdminUserForm>();

  const changesRole = !!account && agencyRoles.includes(account.role);
  const isTourist = account?.role === Roles.Tourist;

  useEffect(() => {
    if (!account) return;
    form.resetFields();
    form.setFieldsValue({
      name: account.name,
      email: account.email,
      role: changesRole ? account.role : undefined,
      userIdentity: isTourist
        ? {
            name: account.identityName ?? "",
            identityDocument: account.identityDocument ?? "",
            nationalityCode: account.identityNationalityCode ?? undefined,
          }
        : undefined,
    });
  }, [account, form, changesRole, isTourist]);

  return (
    <FormModal
      open={!!account}
      title={t("accounts.editTitle", { name: account?.name ?? "" })}
      form={form}
      onCancel={onCancel}
      onFinish={(values) =>
        onOk({
          name: values.name,
          email: values.email,
          role: changesRole ? values.role : undefined,
          userIdentity: isTourist ? values.userIdentity : undefined,
        })
      }
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="email"
        label={t("accounts.email")}
        rules={[{ required: true, type: "email", message: t("usersForm.introduceEmail") }]}
        extra={t("accounts.emailEndsSessions")}
      >
        <Input />
      </Form.Item>
      {changesRole && (
        <Form.Item name="role" label={t("accounts.role")} extra={t("accounts.roleEndsSessions")}>
          <Select options={agencyRoles.map((role) => ({ label: roleLabel(role), value: role }))} />
        </Form.Item>
      )}
      {isTourist && (
        <Card size="small" className="span-2" title={t("accounts.identity")}>
          <IdentityFields path={["userIdentity"]} />
        </Card>
      )}
    </FormModal>
  );
};

export default AccountForm;
