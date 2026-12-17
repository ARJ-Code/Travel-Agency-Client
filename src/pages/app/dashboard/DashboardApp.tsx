import { useEffect, useEffectEvent, useState } from "react";
import { Link } from "react-router";
import { List, message, Segmented, Table, Tag, Typography } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { appDashboard, exportDashboard } from "../../../api/dashboard";
import { adminAudit } from "../../../api/admin";
import {
  ActivityPoint,
  AgencyRanking,
  AgencyState,
  AppSummary,
  CatalogUsage,
  CatalogUsageSummary,
  DashboardOrder,
  FeesSummary,
  PendingWork,
  Ranking,
  Series,
} from "../../../types/dashboard";
import { AuditEntry } from "../../../types/admin";
import { formatMoney, formatOptionalMoney } from "../../../common/format";
import { usePeriod } from "../../../common/dashboard/period";
import DashboardToolbar from "../../../common/dashboard/DashboardToolbar";
import DashboardCard from "../../../common/dashboard/DashboardCard";
import KpiCard from "../../../common/dashboard/KpiCard";
import ExportButton from "../../../common/ExportButton";
import MySpin from "../../../layout/MySpin";
import ActivityChart from "./ActivityChart";

const TOP = 10;

const stateColors: Record<AgencyState, string> = {
  Pending: "gold",
  FeePending: "orange",
  Active: "green",
  Inactive: "default",
  Rejected: "red",
};

// The overview of the platform for the users of the app: agencies and users,
// the sales and revenue of the period, the activity over time, the agencies
// that sell the most, the fees, what waits for an action and the catalog in use
const DashboardApp = () => {
  const { t } = useTranslation("dashboard");
  const { t: tc } = useTranslation();
  const period = usePeriod();
  const { query } = period;
  const [summary, setSummary] = useState<AppSummary>();
  const [activity, setActivity] = useState<Series<ActivityPoint>>();
  const [fees, setFees] = useState<FeesSummary>();
  const [agencies, setAgencies] = useState<Ranking<AgencyRanking>>();
  const [pending, setPending] = useState<PendingWork>();
  const [catalog, setCatalog] = useState<CatalogUsageSummary>();
  const [audit, setAudit] = useState<AuditEntry[]>();
  const [order, setOrder] = useState<DashboardOrder>("revenue");

  const dashboard = appDashboard();
  const show = <T,>(response: { ok: boolean; message: string; value?: T }, set: (v: T) => void) => {
    if (response.ok && response.value) set(response.value);
    else if (!response.ok) message.error(response.message);
  };

  const loadOnce = useEffectEvent(async () => {
    const [p, c, a] = await Promise.all([
      dashboard.pending({}),
      dashboard.catalog({ top: 5 }),
      adminAudit().get({ top: 5, orderBy: [["createdAt", "desc"]] }),
    ]);
    show(p, setPending);
    show(c, setCatalog);
    show(a, setAudit);
  });
  const loadPeriod = useEffectEvent(async () => {
    const [s, a, f] = await Promise.all([
      dashboard.summary(query),
      dashboard.activity(query),
      dashboard.fees(query),
    ]);
    show(s, setSummary);
    show(a, setActivity);
    show(f, setFees);
  });
  const loadAgencies = useEffectEvent(async () =>
    show(await dashboard.agencies({ ...query, top: TOP, orderBy: order }), setAgencies)
  );

  const key = `${query.from}|${query.to}|${query.interval}`;
  useEffect(() => {
    loadOnce();
  }, []);
  useEffect(() => {
    loadPeriod();
  }, [key]);
  useEffect(() => {
    loadAgencies();
  }, [key, order]);

  const currency = summary?.currency ?? "USD";
  const money = (amount: number) => formatMoney(amount, currency);
  const exporter = (endpoint: string, extra: object = {}) => (format: "csv" | "xlsx") =>
    exportDashboard(`dashboard/app/${endpoint}`, { ...query, ...extra }, format);

  const sales = summary?.sales;
  const previous = summary?.previousSales;
  const users = summary?.users ?? [];
  const totalUsers = users.reduce((sum, u) => sum + u.active + u.inactive, 0);

  const usage = (title: string, items: CatalogUsage[]) => (
    <div className="catalog-usage">
      <Typography.Text strong>{title}</Typography.Text>
      {items.length === 0 ? (
        <Typography.Text type="secondary">{t("app.noOffers")}</Typography.Text>
      ) : (
        <ol>
          {items.map((x) => (
            <li key={x.id}>
              <span>{x.name}</span>
              <span className="catalog-usage-count">{t("app.activeOffersCount", { count: x.activeOffers })}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );

  return (
    <div className="m-5 dashboard">
      <div className="app-header">
        <Typography.Title>{t("title")}</Typography.Title>
      </div>
      <DashboardToolbar
        range={period.range}
        onRangeChange={period.setRange}
        interval={period.interval}
        onIntervalChange={period.setInterval}
        extra={<ExportButton onExport={exporter("summary")} />}
      />

      {!summary || !sales || !previous ? (
        <MySpin loading />
      ) : (
        <>
          <div className="kpi-grid">
            <KpiCard
              label={t("app.platformRevenue")}
              value={money(summary.platformRevenue.total)}
              hint={t("app.platformRevenueHint", {
                commission: money(summary.platformRevenue.commission),
                fees: money(summary.platformRevenue.fees),
              })}
            />
            <KpiCard
              label={t("app.salesRevenue")}
              value={money(sales.revenue)}
              current={sales.revenue}
              previous={previous.revenue}
              hint={t("app.byChannel", {
                counter: money(sales.counterRevenue),
                online: money(sales.onlineRevenue),
              })}
            />
            <KpiCard
              label={t("reserves")}
              value={`${sales.reserves}`}
              current={sales.reserves}
              previous={previous.reserves}
              hint={t("channels", { counter: sales.counterReserves, online: sales.onlineReserves })}
            />
            <KpiCard label={t("app.newAgencies")} value={`${summary.newAgencies}`} />
            <KpiCard label={t("app.newTourists")} value={`${summary.newTourists}`} />
            <KpiCard
              label={t("app.catalog")}
              value={`${summary.activeOffers}`}
              hint={t("app.catalogHint", { packages: summary.activePackages })}
            />
          </div>

          <div className="dashboard-columns">
            <DashboardCard title={t("app.agencies")}>
              <div className="state-list">
                {summary.agencies.map((a) => (
                  <Tag key={a.state} color={stateColors[a.state]}>
                    {t(`agencyState.${a.state}`)}: {a.count}
                  </Tag>
                ))}
              </div>
            </DashboardCard>
            <DashboardCard title={t("app.users", { count: totalUsers })}>
              <Table
                rowKey="role"
                size="small"
                pagination={false}
                dataSource={users}
                columns={[
                  { title: t("columns.role"), key: "role", render: (u: AppSummary["users"][number]) => tc(`roles.${u.role}`) },
                  { title: tc("activation.active"), dataIndex: "active", align: "right" },
                  { title: tc("activation.inactive"), dataIndex: "inactive", align: "right" },
                ]}
              />
            </DashboardCard>
          </div>
        </>
      )}

      <DashboardCard title={t("app.activity")} extra={<ExportButton onExport={exporter("activity")} />}>
        {activity ? <ActivityChart series={activity} /> : <MySpin loading />}
      </DashboardCard>

      <div className="dashboard-columns">
        <DashboardCard
          title={t("app.pending")}
          extra={<Link to="/app/accounts/agencies">{t("app.review")}</Link>}
        >
          {!pending ? (
            <MySpin loading />
          ) : (
            <>
              <div className="state-list">
                <Tag color={pending.approvals ? "gold" : "default"}>
                  {t("app.approvals", { count: pending.approvals })}
                </Tag>
                <Tag>{t("app.feePending", { count: pending.feePending })}</Tag>
                <Tag>{t("app.payoutAccounts", { count: pending.payoutAccountsToVerify })}</Tag>
                <Tag>{t("app.settlementRequests", { count: pending.settlementRequests })}</Tag>
                <Tag>{t("app.payoutsPending", { count: pending.payoutsPending })}</Tag>
                <Tag color={pending.chargesOverdue ? "red" : "default"}>
                  {t("app.chargesOverdue", { count: pending.chargesOverdue })}
                </Tag>
              </div>
              <List
                size="small"
                locale={{ emptyText: t("app.noApprovals") }}
                dataSource={pending.oldestApprovals}
                renderItem={(a) => (
                  <List.Item>
                    <Link to="/app/accounts/agencies">{a.name}</Link>
                    <Typography.Text type="secondary">
                      {t("app.waitingSince", { date: dayjs(a.createdAt).format("YYYY-MM-DD") })} ·{" "}
                      {t("app.documents", { count: a.documentCount })}
                    </Typography.Text>
                  </List.Item>
                )}
              />
            </>
          )}
        </DashboardCard>

        <DashboardCard title={t("app.fees")} extra={<ExportButton onExport={exporter("fees")} />}>
          {!fees ? (
            <MySpin loading />
          ) : (
            <div className="kpi-grid kpi-grid-compact">
              <KpiCard
                label={t("app.feesCollected")}
                value={formatMoney(fees.collectedAmount, fees.currency)}
                hint={t("app.agenciesCount", { count: fees.collected })}
              />
              <KpiCard
                label={t("app.feesPending")}
                value={formatMoney(fees.pendingAmount, fees.currency)}
                hint={t("app.agenciesCount", { count: fees.pending })}
              />
              <KpiCard
                label={t("app.currentFee")}
                value={formatOptionalMoney(fees.currentFee, fees.currency)}
              />
            </div>
          )}
        </DashboardCard>
      </div>

      <DashboardCard
        title={t("app.ranking")}
        extra={
          <>
            <Segmented<DashboardOrder>
              size="small"
              value={order}
              onChange={setOrder}
              options={[
                { label: t("byRevenue"), value: "revenue" },
                { label: t("byReserves"), value: "reserves" },
              ]}
            />
            <ExportButton onExport={exporter("agencies", { top: TOP, orderBy: order })} />
          </>
        }
      >
        <Table<AgencyRanking>
          rowKey="id"
          size="small"
          pagination={false}
          scroll={{ x: "max-content" }}
          loading={!agencies}
          dataSource={agencies?.items}
          locale={{ emptyText: t("noSales") }}
          columns={[
            { title: t("columns.agency"), dataIndex: "name" },
            {
              title: t("columns.state"),
              key: "state",
              render: (a: AgencyRanking) => <Tag color={stateColors[a.state]}>{t(`agencyState.${a.state}`)}</Tag>,
            },
            { title: t("columns.reserves"), dataIndex: "reserves", align: "right" },
            { title: t("columns.people"), dataIndex: "people", align: "right" },
            { title: t("columns.revenue"), key: "revenue", align: "right", render: (a: AgencyRanking) => money(a.revenue) },
            { title: t("columns.commission"), key: "commission", align: "right", render: (a: AgencyRanking) => money(a.commission) },
          ]}
        />
      </DashboardCard>

      <div className="dashboard-columns">
        <DashboardCard title={t("app.catalogUsage")}>
          {!catalog ? (
            <MySpin loading />
          ) : (
            <div className="catalog-usage-grid">
              {usage(tc("sider.hotels"), catalog.hotels)}
              {usage(tc("sider.excursions"), catalog.excursions)}
              {usage(tc("sider.flights"), catalog.flights)}
            </div>
          )}
        </DashboardCard>
        <DashboardCard
          title={t("app.recentActions")}
          extra={<Link to="/app/accounts/audit">{t("app.allActions")}</Link>}
        >
          <List
            size="small"
            loading={!audit}
            dataSource={audit ?? []}
            renderItem={(e) => (
              <List.Item>
                <span>{e.action}</span>
                <Typography.Text type="secondary">
                  {tc(`roles.${e.userRole}`)} · {dayjs(e.createdAt).format("YYYY-MM-DD HH:mm")}
                </Typography.Text>
              </List.Item>
            )}
          />
        </DashboardCard>
      </div>
    </div>
  );
};

export default DashboardApp;
