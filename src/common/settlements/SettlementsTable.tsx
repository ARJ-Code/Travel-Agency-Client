import { QueryOptions } from "odata-query";
import { apiExport } from "../../api/fetch";
import { ReactNode, useRef, useState } from "react";
import { Space, Typography, message } from "antd";
import { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { settlement } from "../../api/agency";
import { PageQuery } from "../../types/api";
import { Filter } from "../../types/odata";
import { Settlement, settlementStatuses } from "../../types/settlements";
import { formatMoney } from "../format";
import TableEntities, { TableEntitiesRef } from "../TableEntities";
import SettlementStatusTag from "./SettlementStatusTag";

export interface SettlementsTableProps {
  title: string;
  // columns before the amount, e.g. the agency for the users of the app
  columns?: ColumnsType<Settlement>;
  // the actions of a settlement, with the reload of the page
  actions?: (settlement: Settlement, reload: () => void) => ReactNode;
  // a version that reloads the table when it changes
  version?: number;
  // the settlements of the page, e.g. to look up their agencies
  onLoaded?: (settlements: Settlement[]) => void;
}

const date = (value: string | null) => (value ? dayjs(value).format("YYYY-MM-DD") : "—");

// The settlements (/Settlement), newest first and paginated in the server,
// filtered by state and searched by transfer reference: the amount (+ the
// platform pays the agency, − the agency pays the platform), until when it
// settles, when it is due and when it was paid.
const SettlementsTable = ({
  title,
  columns = [],
  actions,
  version = 0,
  onLoaded,
}: SettlementsTableProps) => {
  const { t } = useTranslation("payments");
  const [loading, setLoading] = useState(false);
  const tableRef = useRef<TableEntitiesRef>({ reload: () => {}, reset: () => {} });

  // the query of the table, for its pages and its export
  const query = (filters: Record<string, string>, search: string): Partial<QueryOptions<Settlement>> => {
    const conditions: Filter[] = [];
    if (filters.status) conditions.push({ status: { eq: filters.status } });
    if (search) conditions.push({ transferReference: { contains: search } });
    return { orderBy: [["createdAt", "desc"]], filter: { and: conditions } };
  };

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: Settlement[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await settlement().get({ ...page, ...query(filters, search) });
    if (response.ok) {
      setDataValue(response.value ?? [], response.total);
      onLoaded?.(response.value ?? []);
    } else message.error(response.message);
    setLoading(false);
  };

  return (
    <TableEntities<Settlement>
      exportFile={(filters, search, format, page) =>
            apiExport("Settlement", { ...query(filters, search), ...page }, format)}
      key={version}
      ref={tableRef}
      title={title}
      loading={loading}
      load={load}
      filters={[
        {
          name: t("settlements.status"),
          key: "status",
          options: settlementStatuses.map((x) => ({
            key: x,
            value: x,
            label: t(`settlementStatus.${x}`),
          })),
          styles: { width: 180 },
        },
      ]}
      columns={[
        {
          title: t("settlements.createdAt"),
          key: "createdAt",
          render: (v: Settlement) => date(v.createdAt),
        },
        ...columns,
        {
          title: t("settlements.amount"),
          key: "amount",
          render: (v: Settlement) => (
            <Typography.Text type={v.amount < 0 ? "danger" : undefined} strong>
              {formatMoney(v.amount, v.currency)}
            </Typography.Text>
          ),
        },
        {
          title: t("settlements.status"),
          key: "status",
          render: (v: Settlement) => <SettlementStatusTag status={v.status} />,
        },
        { title: t("settlements.until"), key: "until", render: (v: Settlement) => date(v.until) },
        { title: t("settlements.dueAt"), key: "dueAt", render: (v: Settlement) => date(v.dueAt) },
        { title: t("settlements.paidAt"), key: "paidAt", render: (v: Settlement) => date(v.paidAt) },
        {
          title: t("settlements.reference"),
          key: "transferReference",
          render: (v: Settlement) =>
            [v.transferReference, v.payoutAccountNumber].filter(Boolean).join(" · ") || "—",
        },
        ...(actions
          ? [
              {
                title: t("settlements.actions"),
                key: "actions",
                fixed: "right" as const,
                render: (v: Settlement) => (
                  <Space size={2}>{actions(v, () => tableRef.current.reload())}</Space>
                ),
              },
            ]
          : []),
      ]}
    />
  );
};

export default SettlementsTable;
