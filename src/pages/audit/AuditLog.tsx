import { QueryOptions } from "odata-query";
import { apiExport } from "../../api/fetch";
import { useState } from "react";
import { message, Tag, Typography } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { adminAudit } from "../../api/admin";
import { AuditEntry } from "../../types/admin";
import { PageQuery } from "../../types/api";
import { Filter } from "../../types/odata";
import TableEntities from "../../common/TableEntities";
import { roleColor, roleLabel } from "../../common/accounts";

// the kinds of entities whose changes are audited
const targetTypes = [
  "User",
  "Agency",
  "HotelOffer",
  "ExcursionOffer",
  "FlightOffer",
  "Package",
  "Hotel",
  "Excursion",
  "Flight",
  "TouristPlace",
  "TouristActivity",
  "Facility",
  "City",
];

const guid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const shortId = (id: string) => id.slice(0, 8);

// "isActive: true → false" for every field of the change
const changes = (data: string | null) => {
  if (!data) return [];
  try {
    const { before = {}, after = {} } = JSON.parse(data) as {
      before?: Record<string, unknown>;
      after?: Record<string, unknown>;
    };
    return Object.keys({ ...before, ...after }).map(
      (key) => `${key}: ${String(before[key] ?? "—")} → ${String(after[key] ?? "—")}`
    );
  } catch {
    return [data];
  }
};

// The audit log: who did what and when, newest first. The users of the app see
// every entry, the admins and managers of an agency the ones about it (the API
// decides). The search takes an id (of the target or of the user) or a part of
// the action.
const AuditLog = () => {
  const { t } = useTranslation("app");
  const [loading, setLoading] = useState(false);

  const target = (type: string) => t(`audit.targets.${type}`, { defaultValue: type });

  // HotelOfferDeactivated -> "Hotel offer deactivated"
  const actionLabel = (entry: AuditEntry) => {
    if (entry.action === `${entry.targetType}Activated`)
      return t("audit.activated", { target: target(entry.targetType) });
    if (entry.action === `${entry.targetType}Deactivated`)
      return t("audit.deactivated", { target: target(entry.targetType) });
    return entry.action;
  };

  // the query of the table, for its pages and its export
  const query = (filters: Record<string, string>, search: string): Partial<QueryOptions<AuditEntry>> => {
    const conditions: Filter[] = [];
    const text = search.trim();
    if (guid.test(text))
      conditions.push({
        or: [
          { targetId: { eq: { type: "guid", value: text } } },
          { userId: { eq: { type: "guid", value: text } } },
        ],
      });
    else if (text) conditions.push({ action: { contains: text } });
    if (filters.targetType) conditions.push({ targetType: { eq: filters.targetType } });

    return {
      orderBy: [["createdAt", "desc"]],
      filter: { and: conditions },
    };
  };

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: AuditEntry[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await adminAudit().get({ ...page, ...query(filters, search) });

    if (response.ok) setDataValue(response.value ?? [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("audit.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <TableEntities<AuditEntry>
          exportFile={(filters, search, format, page) =>
            apiExport("AdminAudit", { ...query(filters, search), ...page }, format)}
          title={t("audit.title")}
          loading={loading}
          load={load}
          filters={[
            {
              name: t("audit.target"),
              key: "targetType",
              options: targetTypes.map((type) => ({ label: target(type), value: type })),
              styles: { width: 180 },
            },
          ]}
          columns={[
            {
              title: t("audit.when"),
              key: "createdAt",
              render: (v: AuditEntry) => dayjs(v.createdAt).format("YYYY-MM-DD HH:mm:ss"),
            },
            {
              title: t("audit.action"),
              key: "action",
              render: (v: AuditEntry) => (
                <Tag color={v.action.endsWith("Deactivated") ? "red" : "green"}>{actionLabel(v)}</Tag>
              ),
            },
            {
              title: t("audit.target"),
              key: "target",
              render: (v: AuditEntry) => (
                <span title={v.targetId}>
                  {target(v.targetType)} {shortId(v.targetId)}
                </span>
              ),
            },
            {
              title: t("audit.who"),
              key: "user",
              render: (v: AuditEntry) => (
                <span title={v.userId}>
                  <Tag color={roleColor[v.userRole]}>{roleLabel(v.userRole)}</Tag>
                  {shortId(v.userId)}
                </span>
              ),
            },
            {
              title: t("audit.change"),
              key: "data",
              render: (v: AuditEntry) => changes(v.data).join(", "),
            },
          ]}
        />
      </div>
    </div>
  );
};

export default AuditLog;
