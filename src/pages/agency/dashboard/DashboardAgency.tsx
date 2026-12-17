import { useEffect, useEffectEvent, useState } from "react";
import { message, Segmented, Table, Tag, Typography } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { agencyDashboard, exportDashboard } from "../../../api/dashboard";
import {
  AgencySummary,
  DashboardOrder,
  EmployeeSales,
  Ranking,
  SalesPoint,
  Series,
  TopOffer,
  TopPackage,
} from "../../../types/dashboard";
import { formatMoney } from "../../../common/format";
import { usePeriod } from "../../../common/dashboard/period";
import DashboardToolbar from "../../../common/dashboard/DashboardToolbar";
import DashboardCard from "../../../common/dashboard/DashboardCard";
import KpiCard from "../../../common/dashboard/KpiCard";
import ExportButton from "../../../common/ExportButton";
import MySpin from "../../../layout/MySpin";
import SalesChart from "./SalesChart";

const TOP = 10;

// The dashboard of the agency, for its admin and managers: the sales of a
// period against the previous one, by channel, over time, the most sold
// packages and offers, and what each user sold at the counter
const DashboardAgency = () => {
  const { t } = useTranslation("dashboard");
  const { t: tc } = useTranslation();
  const period = usePeriod();
  const { query } = period;
  const [summary, setSummary] = useState<AgencySummary>();
  const [sales, setSales] = useState<Series<SalesPoint>>();
  const [packages, setPackages] = useState<Ranking<TopPackage>>();
  const [offers, setOffers] = useState<Ranking<TopOffer>>();
  const [employees, setEmployees] = useState<Ranking<EmployeeSales>>();
  const [packagesOrder, setPackagesOrder] = useState<DashboardOrder>("revenue");
  const [offersOrder, setOffersOrder] = useState<DashboardOrder>("revenue");

  const dashboard = agencyDashboard();

  const show = <T,>(response: { ok: boolean; message: string; value?: T }, set: (v: T) => void) => {
    if (response.ok && response.value) set(response.value);
    else if (!response.ok) message.error(response.message);
  };

  const loadPeriod = useEffectEvent(async () => {
    const [s, o] = await Promise.all([dashboard.summary(query), dashboard.salesOverTime(query)]);
    show(s, setSummary);
    show(o, setSales);
    show(await dashboard.employees(query), setEmployees);
  });
  const loadPackages = useEffectEvent(async () =>
    show(await dashboard.topPackages({ ...query, top: TOP, orderBy: packagesOrder }), setPackages)
  );
  const loadOffers = useEffectEvent(async () =>
    show(await dashboard.topOffers({ ...query, top: TOP, orderBy: offersOrder }), setOffers)
  );

  const key = `${query.from}|${query.to}|${query.interval}`;
  useEffect(() => {
    loadPeriod();
  }, [key]);
  useEffect(() => {
    loadPackages();
  }, [key, packagesOrder]);
  useEffect(() => {
    loadOffers();
  }, [key, offersOrder]);

  const currency = summary?.currency ?? sales?.currency ?? "USD";
  const money = (amount: number) => formatMoney(amount, currency);
  const exporter = (endpoint: string, extra: object = {}) => (format: "csv" | "xlsx") =>
    exportDashboard(`dashboard/agency/${endpoint}`, { ...query, ...extra }, format);

  const orderToggle = (value: DashboardOrder, onChange: (v: DashboardOrder) => void) => (
    <Segmented<DashboardOrder>
      size="small"
      value={value}
      onChange={onChange}
      options={[
        { label: t("byRevenue"), value: "revenue" },
        { label: t("byReserves"), value: "reserves" },
      ]}
    />
  );

  const current = summary?.current;
  const previous = summary?.previous;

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

      {!current || !previous ? (
        <MySpin loading />
      ) : (
        <div className="kpi-grid">
          <KpiCard
            label={t("revenue")}
            value={money(current.revenue)}
            current={current.revenue}
            previous={previous.revenue}
            hint={t("refundsHint", { amount: money(current.refunds) })}
          />
          <KpiCard
            label={t("counterRevenue")}
            value={money(current.counterRevenue)}
            current={current.counterRevenue}
            previous={previous.counterRevenue}
          />
          <KpiCard
            label={t("onlineRevenue")}
            value={money(current.onlineRevenue)}
            current={current.onlineRevenue}
            previous={previous.onlineRevenue}
          />
          <KpiCard
            label={t("netRevenue")}
            value={money(current.netRevenue)}
            current={current.netRevenue}
            previous={previous.netRevenue}
            hint={t("commissionHint", { amount: money(current.commission) })}
          />
          <KpiCard
            label={t("reserves")}
            value={`${current.reserves}`}
            current={current.reserves}
            previous={previous.reserves}
            hint={t("channels", { counter: current.counterReserves, online: current.onlineReserves })}
          />
          <KpiCard
            label={t("people")}
            value={`${current.people}`}
            current={current.people}
            previous={previous.people}
          />
          <KpiCard
            label={t("averageTicket")}
            value={money(current.averageTicket)}
            current={current.averageTicket}
            previous={previous.averageTicket}
          />
        </div>
      )}

      <DashboardCard
        title={t("agency.salesOverTime")}
        extra={<ExportButton onExport={exporter("sales-over-time")} />}
      >
        {sales ? <SalesChart series={sales} /> : <MySpin loading />}
      </DashboardCard>

      <div className="dashboard-columns">
        <DashboardCard
          title={t("agency.topPackages")}
          extra={
            <>
              {orderToggle(packagesOrder, setPackagesOrder)}
              <ExportButton onExport={exporter("top-packages", { top: TOP, orderBy: packagesOrder })} />
            </>
          }
        >
          <Table<TopPackage>
            rowKey="id"
            size="small"
            pagination={false}
            scroll={{ x: "max-content" }}
            loading={!packages}
            dataSource={packages?.items}
            columns={[
              {
                title: t("columns.package"),
                key: "name",
                render: (p: TopPackage) => (
                  <>
                    {p.name} {p.isSingleOffer && <Tag>{t("singleOffer")}</Tag>}
                    {!p.isActive && <Tag>{tc("activation.inactive")}</Tag>}
                  </>
                ),
              },
              { title: t("columns.reserves"), dataIndex: "reserves", align: "right" },
              { title: t("columns.people"), dataIndex: "people", align: "right" },
              { title: t("columns.revenue"), key: "revenue", align: "right", render: (p: TopPackage) => money(p.revenue) },
              { title: t("columns.left"), key: "left", align: "right", render: (p: TopPackage) => p.availablePlaces ?? "—" },
            ]}
          />
        </DashboardCard>

        <DashboardCard
          title={t("agency.topOffers")}
          extra={
            <>
              {orderToggle(offersOrder, setOffersOrder)}
              <ExportButton onExport={exporter("top-offers", { top: TOP, orderBy: offersOrder })} />
            </>
          }
        >
          <Table<TopOffer>
            rowKey="id"
            size="small"
            pagination={false}
            scroll={{ x: "max-content" }}
            loading={!offers}
            dataSource={offers?.items}
            columns={[
              {
                title: t("columns.offer"),
                key: "name",
                render: (o: TopOffer) => (
                  <>
                    {o.name} <Tag>{t(`offerType.${o.type}`)}</Tag>
                    {o.startDate && (
                      <Typography.Text type="secondary">{dayjs(o.startDate).format("YYYY-MM-DD")}</Typography.Text>
                    )}
                  </>
                ),
              },
              { title: t("columns.reserves"), dataIndex: "reserves", align: "right" },
              { title: t("columns.people"), dataIndex: "people", align: "right" },
              { title: t("columns.revenue"), key: "revenue", align: "right", render: (o: TopOffer) => money(o.revenue) },
              { title: t("columns.left"), dataIndex: "availablePlaces", align: "right" },
            ]}
          />
        </DashboardCard>
      </div>

      <DashboardCard
        title={t("agency.employees")}
        extra={<ExportButton onExport={exporter("employees")} />}
      >
        <Table<EmployeeSales>
          rowKey="id"
          size="small"
          pagination={false}
          scroll={{ x: "max-content" }}
          loading={!employees}
          dataSource={employees?.items}
          columns={[
            {
              title: t("columns.user"),
              key: "name",
              render: (u: EmployeeSales) => (
                <>
                  {u.name} <Typography.Text type="secondary">{u.email}</Typography.Text>
                  {!u.isActive && <Tag>{tc("activation.inactive")}</Tag>}
                </>
              ),
            },
            { title: t("columns.role"), key: "role", render: (u: EmployeeSales) => tc(`roles.${u.role}`) },
            { title: t("columns.tickets"), dataIndex: "tickets", align: "right" },
            { title: t("columns.people"), dataIndex: "people", align: "right" },
            { title: t("columns.revenue"), key: "revenue", align: "right", render: (u: EmployeeSales) => money(u.revenue) },
          ]}
        />
      </DashboardCard>
    </div>
  );
};

export default DashboardAgency;
