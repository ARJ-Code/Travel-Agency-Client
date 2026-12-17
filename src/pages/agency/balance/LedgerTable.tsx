import { QueryOptions } from "odata-query";
import { apiExport } from "../../../api/fetch";
import { useState } from "react";
import { Tag, message } from "antd";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { ledger } from "../../../api/agency";
import { PageQuery } from "../../../types/api";
import { Filter } from "../../../types/odata";
import { LedgerEntry, LedgerType, ledgerTypes } from "../../../types/settlements";
import { formatMoney } from "../../../common/format";
import TableEntities from "../../../common/TableEntities";

const colors: Record<LedgerType, string> = {
  OnlineSale: "blue",
  CounterSale: "green",
  Refund: "volcano",
};

// The movements of the balance of the agency (/Ledger), newest first: every
// sale and refund with the commission of the platform and what is left for
// the agency, and whether a settlement already closed it. Searched by
// currency.
const LedgerTable = ({ version = 0 }: { version?: number }) => {
  const { t } = useTranslation("payments");
  const [loading, setLoading] = useState(false);

  // the query of the table, for its pages and its export
  const query = (filters: Record<string, string>, search: string): Partial<QueryOptions<LedgerEntry>> => {
    const conditions: Filter[] = [];
    if (filters.type) conditions.push({ type: { eq: filters.type } });
    if (filters.settled === "true") conditions.push({ settlementId: { ne: null } });
    if (filters.settled === "false") conditions.push({ settlementId: { eq: null } });
    if (search) conditions.push({ currency: { contains: search.toUpperCase() } });
    return { orderBy: [["createdAt", "desc"]], filter: { and: conditions } };
  };

  const load = async (
    filters: Record<string, string>,
    search: string,
    page: PageQuery,
    setDataValue: (data: LedgerEntry[], total?: number) => void
  ) => {
    setLoading(true);
    const response = await ledger().get({ ...page, ...query(filters, search) });
    if (response.ok) setDataValue(response.value ?? [], response.total);
    else message.error(response.message);
    setLoading(false);
  };

  return (
    <TableEntities<LedgerEntry>
      exportFile={(filters, search, format, page) =>
            apiExport("Ledger", { ...query(filters, search), ...page }, format)}
      key={version}
      title={t("ledger.title")}
      loading={loading}
      load={load}
      filters={[
        {
          name: t("ledger.type"),
          key: "type",
          options: ledgerTypes.map((x) => ({ key: x, value: x, label: t(`ledgerType.${x}`) })),
          styles: { width: 160 },
        },
        {
          name: t("ledger.settled"),
          key: "settled",
          options: [
            { key: "true", value: "true", label: t("ledger.settledYes") },
            { key: "false", value: "false", label: t("ledger.settledNo") },
          ],
          styles: { width: 150 },
        },
      ]}
      columns={[
        {
          title: t("ledger.createdAt"),
          key: "createdAt",
          render: (v: LedgerEntry) => dayjs(v.createdAt).format("YYYY-MM-DD HH:mm"),
        },
        {
          title: t("ledger.type"),
          key: "type",
          render: (v: LedgerEntry) => <Tag color={colors[v.type]}>{t(`ledgerType.${v.type}`)}</Tag>,
        },
        {
          title: t("ledger.amount"),
          key: "amount",
          render: (v: LedgerEntry) => formatMoney(v.amount, v.currency),
        },
        {
          title: t("ledger.commission"),
          key: "commission",
          render: (v: LedgerEntry) =>
            `${formatMoney(v.commission, v.currency)} (${v.commissionRate}%)`,
        },
        {
          title: t("ledger.net"),
          key: "net",
          render: (v: LedgerEntry) => formatMoney(v.net, v.currency),
        },
        {
          title: t("ledger.settled"),
          key: "settlementId",
          render: (v: LedgerEntry) =>
            v.settlementId ? t("ledger.settledYes") : t("ledger.settledNo"),
        },
      ]}
    />
  );
};

export default LedgerTable;
