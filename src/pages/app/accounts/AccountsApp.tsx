import { QueryOptions } from "odata-query";
import { apiExport } from "../../../api/fetch";
import { FC, useContext, useRef, useState } from "react";
import { Button, message, Popconfirm, Space, Tag, Tooltip, Typography } from "antd";
import { DeleteOutlined, EditOutlined, KeyOutlined, PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { adminAgency, adminUser } from "../../../api/admin";
import { userSystem } from "../../../api/auth";
import { AdminUser } from "../../../types/admin";
import { ApiResponse, PageQuery } from "../../../types/api";
import { Roles } from "../../../types/auth";
import { Filter } from "../../../types/odata";
import { UserContext } from "../../../context/UserContext";
import TableEntities, { TableEntitiesRef } from "../../../common/TableEntities";
import ActiveSwitch from "../../../common/ActiveSwitch";
import { odataOptions } from "../../../common/odataOptions";
import { accountRoles, roleColor, roleLabel } from "../../../common/accounts";
import { isAppRole } from "../../../common/roles";
import AccountForm from "./AccountForm";
import PasswordForm from "../../../common/PasswordForm";
import UserForm from "../users/UsersForm";

export interface AccountsAppProps {
  // only the employees of the app, which its admin also registers here
  employees?: boolean;
}

// Every user of the platform (tourists, agency users, users of the app), for
// the users of the app: who they are, switching them on and off, editing them
// and setting their passwords. Only the admin of the app touches the users of
// the app, and nobody switches themselves. With employees, the same list of
// the employees of the app only, where its admin registers and deletes them.
const AccountsApp: FC<AccountsAppProps> = ({ employees = false }) => {
  const { t } = useTranslation("app");
  const { user } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<AdminUser>();
  const [settingPassword, setSettingPassword] = useState<AdminUser>();
  const [creating, setCreating] = useState(false);
  const tableRef = useRef<TableEntitiesRef>({ reload: () => {}, reset: () => {} });

  // the query of the table, for its pages and its export
  const query = (filters: Record<string, string>, search: string): Partial<QueryOptions<AdminUser>> => {
    const conditions: Filter[] = [];
    if (search)
      conditions.push({ or: [{ name: { contains: search } }, { email: { contains: search } }] });
    if (employees) conditions.push({ role: { eq: Roles.EmployeeApp } });
    else if (filters.role) conditions.push({ role: { eq: filters.role } });
    if (filters.isActive) conditions.push({ isActive: { eq: filters.isActive === "true" } });
    if (filters.agencyId)
      conditions.push({ agencyId: { eq: { type: "guid", value: filters.agencyId } } });

    return {
      orderBy: [["createdAt", "desc"]],
      filter: { and: conditions },
    };
  };

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: AdminUser[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await adminUser().get({ ...page, ...query(filters, search) });

    if (response.ok) setDataValue(response.value ?? [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  const canEdit = (account: AdminUser) =>
    !isAppRole(account.role) || user?.role === Roles.AdminApp;

  const canSwitch = (account: AdminUser) => account.id !== user?.id && canEdit(account);

  const remove = async (account: AdminUser) => {
    const response = await userSystem().remove(account.id);
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    message.success(t("accounts.deleted", { name: account.name }));
    tableRef.current.reload();
  };

  // closes the form and reloads only if the API accepted it
  const save = async <T,>(response: ApiResponse<T>, done: string, close: () => void) => {
    if (response.ok) {
      message.success(done);
      close();
      tableRef.current.reload();
    }
    return response;
  };

  const title = employees ? t("users.employeesTitle") : t("accounts.title");

  const stateFilter = {
    name: t("accounts.state"),
    key: "isActive",
    options: [
      { label: t("accounts.active"), value: "true" },
      { label: t("accounts.inactive"), value: "false" },
    ],
    styles: { width: 140 },
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{title}</Typography.Title>
        {employees && user?.role === Roles.AdminApp && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            {t("usersForm.new")}
          </Button>
        )}
      </div>
      <div className="m-10">
        <TableEntities<AdminUser>
          exportFile={(filters, search, format, page) =>
            apiExport("AdminUser", { ...query(filters, search), ...page }, format)}
          ref={tableRef}
          title={title}
          loading={loading}
          load={load}
          filters={
            employees
              ? [stateFilter]
              : [
                  {
                    name: t("accounts.role"),
                    key: "role",
                    options: accountRoles.map((role) => ({ label: roleLabel(role), value: role })),
                    styles: { width: 170 },
                  },
                  {
                    name: t("accounts.agency"),
                    key: "agencyId",
                    fetchOptions: odataOptions(adminAgency().get, {
                      label: (a) => a.name,
                      select: ["id", "name"],
                    }),
                    styles: { width: 200 },
                  },
                  stateFilter,
                ]
          }
          columns={[
            { title: t("shared.name"), key: "name", render: (v: AdminUser) => v.name },
            { title: t("accounts.email"), key: "email", render: (v: AdminUser) => v.email },
            ...(employees
              ? []
              : [
                  {
                    title: t("accounts.role"),
                    key: "role",
                    render: (v: AdminUser) => (
                      <Tag color={roleColor[v.role]}>{roleLabel(v.role)}</Tag>
                    ),
                  },
                  {
                    title: t("accounts.agency"),
                    key: "agencyName",
                    render: (v: AdminUser) => v.agencyName ?? "—",
                  },
                ]),
            {
              title: t("accounts.registered"),
              key: "createdAt",
              render: (v: AdminUser) => dayjs(v.createdAt).format("YYYY-MM-DD"),
            },
            {
              title: t("accounts.active"),
              key: "isActive",
              render: (v: AdminUser) => (
                <ActiveSwitch
                  active={v.isActive}
                  label={v.name}
                  disabled={!canSwitch(v)}
                  onChange={(isActive) => adminUser().setActive(v.id, isActive)}
                  onChanged={() => tableRef.current.reload()}
                />
              ),
            },
            {
              title: t("accounts.actions"),
              key: "actions",
              fixed: "right",
              render: (v: AdminUser) =>
                canEdit(v) && (
                  <Space size={2}>
                    <Tooltip title={t("accounts.edit")}>
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        aria-label={t("accounts.editUser", { name: v.name })}
                        onClick={() => setEditing(v)}
                      />
                    </Tooltip>
                    <Tooltip title={t("accounts.setPassword")}>
                      <Button
                        type="text"
                        icon={<KeyOutlined />}
                        aria-label={t("accounts.setPasswordOf", { name: v.name })}
                        onClick={() => setSettingPassword(v)}
                      />
                    </Tooltip>
                    {employees && v.id !== user?.id && (
                      <Popconfirm
                        title={t("accounts.deleteConfirm", { name: v.name })}
                        description={t("accounts.cannotUndo")}
                        okText={t("accounts.delete")}
                        okButtonProps={{ danger: true }}
                        onConfirm={() => remove(v)}
                      >
                        <Tooltip title={t("accounts.delete")}>
                          <Button
                            type="text"
                            danger
                            icon={<DeleteOutlined />}
                            aria-label={t("accounts.deleteUser", { name: v.name })}
                          />
                        </Tooltip>
                      </Popconfirm>
                    )}
                  </Space>
                ),
            },
          ]}
        />
      </div>

      {employees && (
        <UserForm
          open={creating}
          onCancel={() => setCreating(false)}
          onOk={async (form) =>
            save(await userSystem().create(form), t("accounts.created"), () => setCreating(false))
          }
        />
      )}
      <AccountForm
        account={editing}
        onCancel={() => setEditing(undefined)}
        onOk={async (form) =>
          save(await adminUser().update(editing!.id, form), t("accounts.edited"), () =>
            setEditing(undefined)
          )
        }
      />
      <PasswordForm
        name={settingPassword?.name ?? null}
        onCancel={() => setSettingPassword(undefined)}
        onOk={async (password) =>
          save(
            await adminUser().setPassword(settingPassword!.id, password),
            t("accounts.passwordSet"),
            () => setSettingPassword(undefined)
          )
        }
      />
    </div>
  );
};

export default AccountsApp;
