import { useContext, useRef, useState } from "react";
import { message, Tag, Typography } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { adminAgency, adminUser } from "../../../api/admin";
import { AdminUser } from "../../../types/admin";
import { PageQuery } from "../../../types/api";
import { Roles } from "../../../types/auth";
import { Filter } from "../../../types/odata";
import { UserContext } from "../../../context/UserContext";
import TableEntities, { TableEntitiesRef } from "../../../common/TableEntities";
import ActiveSwitch from "../../../common/ActiveSwitch";
import { odataOptions } from "../../../common/odataOptions";
import { accountRoles, roleColor, roleLabel } from "../../../common/accounts";
import { isAppRole } from "../../../common/roles";

// Every user of the platform (tourists, agency users, users of the app), for
// the users of the app: who they are and switching them on and off. Only the
// admin of the app switches the users of the app, and nobody switches
// themselves.
const AccountsApp = () => {
  const { t } = useTranslation("app");
  const { user } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const tableRef = useRef<TableEntitiesRef>({ reload: () => {}, reset: () => {} });

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: AdminUser[], total?: number) => void
  ) => {
    const conditions: Filter[] = [];
    if (search)
      conditions.push({ or: [{ name: { contains: search } }, { email: { contains: search } }] });
    if (filters.role) conditions.push({ role: { eq: filters.role } });
    if (filters.isActive) conditions.push({ isActive: { eq: filters.isActive === "true" } });
    if (filters.agencyId)
      conditions.push({ agencyId: { eq: { type: "guid", value: filters.agencyId } } });

    setLoading(true);
    const response = await adminUser().get({
      ...page,
      orderBy: [["createdAt", "desc"]],
      filter: { and: conditions },
    });

    if (response.ok) setDataValue(response.value ?? [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  const canSwitch = (account: AdminUser) =>
    account.id !== user?.id && (!isAppRole(account.role) || user?.role === Roles.AdminApp);

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("accounts.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <TableEntities<AdminUser>
          ref={tableRef}
          title={t("accounts.title")}
          loading={loading}
          load={load}
          filters={[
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
            {
              name: t("accounts.state"),
              key: "isActive",
              options: [
                { label: t("accounts.active"), value: "true" },
                { label: t("accounts.inactive"), value: "false" },
              ],
              styles: { width: 140 },
            },
          ]}
          columns={[
            { title: t("shared.name"), key: "name", render: (v: AdminUser) => v.name },
            { title: t("accounts.email"), key: "email", render: (v: AdminUser) => v.email },
            {
              title: t("accounts.role"),
              key: "role",
              render: (v: AdminUser) => <Tag color={roleColor[v.role]}>{roleLabel(v.role)}</Tag>,
            },
            {
              title: t("accounts.agency"),
              key: "agencyName",
              render: (v: AdminUser) => v.agencyName ?? "—",
            },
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
          ]}
        />
      </div>
    </div>
  );
};

export default AccountsApp;
