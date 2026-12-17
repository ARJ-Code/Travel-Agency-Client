import { ReactNode } from "react";
import { DatePicker, Segmented } from "antd";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { DashboardInterval } from "../../types/dashboard";
import { DateRange, lastDays } from "./period";

export interface DashboardToolbarProps {
  range: DateRange;
  onRangeChange: (range: DateRange) => void;
  interval: DashboardInterval;
  onIntervalChange: (interval: DashboardInterval) => void;
  extra?: ReactNode;
}

// The period of a dashboard: a range of days (with the usual ones as presets)
// and the interval of its charts
const DashboardToolbar = ({
  range,
  onRangeChange,
  interval,
  onIntervalChange,
  extra,
}: DashboardToolbarProps) => {
  const { t } = useTranslation("dashboard");

  return (
    <div className="dashboard-toolbar">
      <DatePicker.RangePicker
        aria-label={t("period")}
        value={range}
        allowClear={false}
        disabledDate={(day) => day.isAfter(dayjs().endOf("day"))}
        presets={[
          { label: t("presets.7"), value: lastDays(7) },
          { label: t("presets.30"), value: lastDays(30) },
          { label: t("presets.90"), value: lastDays(90) },
          { label: t("presets.365"), value: lastDays(365) },
        ]}
        onChange={(value) => {
          if (value?.[0] && value[1]) onRangeChange([value[0], value[1]]);
        }}
      />
      <Segmented<DashboardInterval>
        value={interval}
        onChange={onIntervalChange}
        options={[
          { label: t("interval.day"), value: "day" },
          { label: t("interval.week"), value: "week" },
          { label: t("interval.month"), value: "month" },
        ]}
      />
      {extra}
    </div>
  );
};

export default DashboardToolbar;
