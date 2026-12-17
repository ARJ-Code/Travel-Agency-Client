import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslation } from "react-i18next";
import { Empty } from "antd";
import { SalesPoint, Series } from "../../../types/dashboard";
import { formatMoney } from "../../../common/format";
import { periodLabel } from "../../../common/dashboard/period";
import { useChartColors } from "../../../common/dashboard/chartColors";

// the revenue of each period, stacked by channel (counter and online)
const SalesChart = ({ series }: { series: Series<SalesPoint> }) => {
  const { t } = useTranslation("dashboard");
  const colors = useChartColors();
  if (series.points.every((p) => p.reserves === 0 && p.revenue === 0))
    return <Empty description={t("noSales")} />;

  const data = series.points.map((p) => ({ ...p, label: periodLabel(p.period, series.interval) }));
  const money = (value: number) => formatMoney(value, series.currency);

  return (
    <div className="dashboard-chart" role="img" aria-label={t("agency.salesOverTime")}>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 12 }} stroke={colors.grid} />
          <YAxis
            tick={{ fill: colors.text, fontSize: 12 }}
            stroke={colors.grid}
            tickFormatter={(v: number) => money(v)}
            width={80}
          />
          <Tooltip
            formatter={(value) => money(Number(value))}
            contentStyle={{ background: colors.surface, borderColor: colors.grid }}
          />
          <Legend />
          <Bar
            dataKey="counterRevenue"
            name={t("counter")}
            stackId="revenue"
            fill={colors.primary}
          />
          <Bar
            dataKey="onlineRevenue"
            name={t("online")}
            stackId="revenue"
            fill={colors.accent}
            radius={[3, 3, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SalesChart;
