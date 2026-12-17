import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Empty } from "antd";
import { useTranslation } from "react-i18next";
import { ActivityPoint, Series } from "../../../types/dashboard";
import { formatMoney } from "../../../common/format";
import { periodLabel } from "../../../common/dashboard/period";
import { useChartColors } from "../../../common/dashboard/chartColors";

// the registrations and the reserves of each period (left axis) and the
// revenue of the platform's sales (right axis)
const ActivityChart = ({ series }: { series: Series<ActivityPoint> }) => {
  const { t } = useTranslation("dashboard");
  const colors = useChartColors();
  if (series.points.every((p) => !p.newAgencies && !p.newTourists && !p.reserves && !p.revenue))
    return <Empty description={t("noActivity")} />;

  const data = series.points.map((p) => ({ ...p, label: periodLabel(p.period, series.interval) }));
  const money = (value: number) => formatMoney(value, series.currency);
  const axis = { fill: colors.text, fontSize: 12 };

  return (
    <div className="dashboard-chart" role="img" aria-label={t("app.activity")}>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={axis} stroke={colors.grid} />
          <YAxis yAxisId="count" allowDecimals={false} tick={axis} stroke={colors.grid} width={40} />
          <YAxis
            yAxisId="money"
            orientation="right"
            tick={axis}
            stroke={colors.grid}
            tickFormatter={(v: number) => money(v)}
            width={80}
          />
          <Tooltip
            formatter={(value, name) =>
              name === t("revenue") ? money(Number(value)) : Number(value)
            }
            contentStyle={{ background: colors.surface, borderColor: colors.grid }}
          />
          <Legend />
          <Bar yAxisId="count" dataKey="newAgencies" name={t("app.newAgencies")} fill={colors.primary} />
          <Bar yAxisId="count" dataKey="newTourists" name={t("app.newTourists")} fill={colors.third} />
          <Line yAxisId="count" dataKey="reserves" name={t("reserves")} stroke={colors.text} dot={false} />
          <Line
            yAxisId="money"
            dataKey="revenue"
            name={t("revenue")}
            stroke={colors.accent}
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ActivityChart;
