import { QueryOptions } from "odata-query";
import { apiExport } from "../../../api/fetch";
import { useRef, useState } from "react";
import { Button, message, Popconfirm, Space, Tag, Tooltip, Typography } from "antd";
import { DeleteOutlined, EditOutlined, KeyOutlined, PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { userAgency } from "../../../api/auth";
import { Roles, UserAgency, UserAgencyEditForm, UserAgencyFormType } from "../../../types/auth";
import { ApiResponse, PageQuery } from "../../../types/api";
import { Filter } from "../../../types/odata";
import TableEntities, { TableEntitiesRef } from "../../../common/TableEntities";
import ActiveSwitch from "../../../common/ActiveSwitch";
import PasswordForm from "../../../common/PasswordForm";
import { useAgencyApproval } from "../../../common/agency/approval";
import UserAgencyForm from "./UsersAgencyForm";

// The managers and employees of the agency, for its admin (who is not listed):
// searching them, switching them on and off, creating, editing and deleting
// them and setting their passwords. A new email, role or password ends their
// sessions. While the agency only reads, the writes are disabled.
const UsersAgency = () => {
  const { t } = useTranslation("agency");
  const { blockedReason } = useAgencyApproval();
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<UserAgency>();
  const [settingPassword, setSettingPassword] = useState<UserAgency>();
  const tableRef = useRef<TableEntitiesRef>({ reload: () => {}, reset: () => {} });

  const locked = !!blockedReason;

  // the query of the table, for its pages and its export
  const query = (filters: Record<string, string>, search: string): Partial<QueryOptions<UserAgency>> => {
    const conditions: Filter[] = [];
    if (search)
      conditions.push({ or: [{ name: { contains: search } }, { email: { contains: search } }] });
    if (filters.role) conditions.push({ role: { eq: filters.role } });
    if (filters.isActive) conditions.push({ isActive: { eq: filters.isActive === "true" } });

    return {
      select: ["id", "name", "email", "role", "isActive", "createdAt"],
      orderBy: [["createdAt", "desc"]],
      filter: { and: conditions },
    };
  };

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: UserAgency[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await userAgency().get({ ...page, ...query(filters, search) });

    if (response.ok) setDataValue(response.value ?? [], response.total);
    else message.error(response.message);
    setLoading(false);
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

  const remove = async (user: UserAgency) => {
    const response = await userAgency().remove(user.id);
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    message.success(t("users.deleted", { name: user.name }));
    tableRef.current.reload();
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("users.title")}</Typography.Title>
        <Tooltip title={blockedReason}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            disabled={locked}
            onClick={() => setCreating(true)}
          >
            {t("userForm.newTitle")}
          </Button>
        </Tooltip>
      </div>
      <div className="m-10">
        <TableEntities<UserAgency>
          exportFile={(filters, search, format, page) =>
            apiExport("UserAgency", { ...query(filters, search), ...page }, format)}
          ref={tableRef}
          title={t("users.title")}
          loading={loading}
          load={load}
          filters={[
            {
              name: t("users.role"),
              key: "role",
              options: [
                { label: t("users.manager"), value: Roles.ManagerAgency },
                { label: t("users.employee"), value: Roles.EmployeeAgency },
              ],
              styles: { width: 150 },
            },
            {
              name: t("users.state"),
              key: "isActive",
              options: [
                { label: t("users.active"), value: "true" },
                { label: t("users.inactive"), value: "false" },
              ],
              styles: { width: 140 },
            },
          ]}
          columns={[
            { title: t("users.name"), key: "name", render: (v: UserAgency) => v.name },
            { title: t("users.email"), key: "email", render: (v: UserAgency) => v.email },
            {
              title: t("users.role"),
              key: "role",
              render: (v: UserAgency) =>
                v.role === Roles.ManagerAgency ? (
                  <Tag color="blue">{t("users.manager")}</Tag>
                ) : (
                  <Tag color="green">{t("users.employee")}</Tag>
                ),
            },
            {
              title: t("users.registered"),
              key: "createdAt",
              render: (v: UserAgency) => dayjs(v.createdAt).format("YYYY-MM-DD"),
            },
            {
              title: t("users.active"),
              key: "isActive",
              render: (v: UserAgency) => (
                <ActiveSwitch
                  active={v.isActive}
                  label={v.name}
                  disabled={locked}
                  onChange={(isActive) => userAgency().setActive(v.id, isActive)}
                  onChanged={() => tableRef.current.reload()}
                />
              ),
            },
            {
              title: t("users.actions"),
              key: "actions",
              fixed: "right",
              render: (v: UserAgency) => (
                <Space size={2}>
                  <Tooltip title={blockedReason ?? t("users.edit")}>
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      disabled={locked}
                      aria-label={t("users.editUser", { name: v.name })}
                      onClick={() => setEditing(v)}
                    />
                  </Tooltip>
                  <Tooltip title={blockedReason ?? t("users.setPassword")}>
                    <Button
                      type="text"
                      icon={<KeyOutlined />}
                      disabled={locked}
                      aria-label={t("users.setPasswordOf", { name: v.name })}
                      onClick={() => setSettingPassword(v)}
                    />
                  </Tooltip>
                  <Popconfirm
                    title={t("users.deleteConfirm", { name: v.name })}
                    description={t("users.cannotUndo")}
                    okText={t("users.delete")}
                    okButtonProps={{ danger: true }}
                    disabled={locked}
                    onConfirm={() => remove(v)}
                  >
                    <Tooltip title={blockedReason ?? t("users.delete")}>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        disabled={locked}
                        aria-label={t("users.deleteUser", { name: v.name })}
                      />
                    </Tooltip>
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </div>

      <UserAgencyForm
        open={creating}
        onCancel={() => setCreating(false)}
        onOk={async (form) =>
          save(await userAgency().create(form as UserAgencyFormType), t("users.created"), () =>
            setCreating(false)
          )
        }
      />
      {editing && (
        <UserAgencyForm
          open={!!editing}
          values={{ name: editing.name, email: editing.email, role: editing.role }}
          onCancel={() => setEditing(undefined)}
          onOk={async (form) =>
            save(
              await userAgency().update(editing.id, form as UserAgencyEditForm),
              t("users.edited"),
              () => setEditing(undefined)
            )
          }
        />
      )}
      <PasswordForm
        name={settingPassword?.name ?? null}
        onCancel={() => setSettingPassword(undefined)}
        onOk={async (password) =>
          save(
            await userAgency().setPassword(settingPassword!.id, password),
            t("users.passwordSet"),
            () => setSettingPassword(undefined)
          )
        }
      />
    </div>
  );
};

export default UsersAgency;
