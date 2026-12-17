import { useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { DashboardInterval, DashboardQuery } from "../../types/dashboard";

export type DateRange = [Dayjs, Dayjs];

// the last 30 days, today included
export const lastDays = (days: number): DateRange => [
  dayjs().subtract(days - 1, "day").startOf("day"),
  dayjs().endOf("day"),
];

// the query of a range: from its first day to the start of the day after the
// last one (the API takes "to" as exclusive)
export const periodQuery = (range: DateRange, interval: DashboardInterval): DashboardQuery => ({
  from: range[0].startOf("day").toISOString(),
  to: range[1].add(1, "day").startOf("day").toISOString(),
  interval,
});

// The period of a dashboard: a range of days and the interval of its series
export const usePeriod = () => {
  const [range, setRange] = useState<DateRange>(() => lastDays(30));
  const [interval, setInterval] = useState<DashboardInterval>("day");
  return { range, setRange, interval, setInterval, query: periodQuery(range, interval) };
};

// the label of a period of a series
export const periodLabel = (period: string, interval: DashboardInterval) =>
  dayjs(period).format(interval === "month" ? "MMM YYYY" : "MMM D");

// the change against the previous period, in percent (null without a base)
export const change = (current: number, previous: number) =>
  previous === 0 ? null : ((current - previous) / Math.abs(previous)) * 100;
