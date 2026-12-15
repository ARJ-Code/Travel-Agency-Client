import { useRef, useState } from "react";
import { message, Typography } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { adminAgency } from "../../../api/admin";
import { AdminAgency } from "../../../types/admin";
import { PageQuery } from "../../../types/api";
import { Filter } from "../../../types/odata";
import TableEntities, { TableEntitiesRef } from "../../../common/TableEntities";
import ActiveSwitch from "../../../common/ActiveSwitch";

// Every agency of the platform, for the users of the app: an inactive agency
// blocks all its users and its offers are no longer sold.
const AgenciesApp = () => {
  const { t } = useTranslation("app");
  const [loading, setLoading] = useState(false);
  const tableRef = useRef<TableEntitiesRef>({ reload: () => {}, reset: () => {} });

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: AdminAgency[], total?: number) => void
  ) => {
    const conditions: Filter[] = [];
    if (search) conditions.push({ name: { contains: search } });
    if (filters.isActive) conditions.push({ isActive: { eq: filters.isActive === "true" } });

    setLoading(true);
    const response = await adminAgency().get({
      ...page,
      orderBy: [["createdAt", "desc"]],
      filter: { and: conditions },
    });

    if (response.ok) setDataValue(response.value ?? [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("agencies.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <TableEntities<AdminAgency>
          ref={tableRef}
          title={t("agencies.title")}
          loading={loading}
          load={load}
          filters={[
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
            { title: t("shared.name"), key: "name", render: (v: AdminAgency) => v.name },
            { title: t("shared.address"), key: "address", render: (v: AdminAgency) => v.address },
            { title: t("agencies.fax"), key: "faxNumber", render: (v: AdminAgency) => v.faxNumber },
            { title: t("agencies.users"), key: "userCount", render: (v: AdminAgency) => v.userCount },
            { title: t("agencies.offers"), key: "offerCount", render: (v: AdminAgency) => v.offerCount },
            {
              title: t("accounts.registered"),
              key: "createdAt",
              render: (v: AdminAgency) => dayjs(v.createdAt).format("YYYY-MM-DD"),
            },
            {
              title: t("accounts.active"),
              key: "isActive",
              render: (v: AdminAgency) => (
                <ActiveSwitch
                  active={v.isActive}
                  label={v.name}
                  onChange={(isActive) => adminAgency().setActive(v.id, isActive)}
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

export default AgenciesApp;
