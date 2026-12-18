import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { change } from "./period";

export interface KpiCardProps {
  label: string;
  value: string;
  // with them, the change against the previous period
  current?: number;
  previous?: number;
  hint?: string;
}

// A number of a dashboard, with how it changed against the previous period
const KpiCard = ({ label, value, current, previous, hint }: KpiCardProps) => {
  const { t } = useTranslation("dashboard");
  const delta = current !== undefined && previous !== undefined ? change(current, previous) : undefined;

  return (
    <div className="kpi-card">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
      {delta !== undefined && (
        <span
          className={`kpi-change ${delta === null ? "" : delta >= 0 ? "is-up" : "is-down"}`}
          title={t("vsPrevious")}
        >
          {delta === null ? (
            t("noPrevious")
          ) : (
            <>
              {delta >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}{" "}
              {t("change", { value: Math.abs(delta).toFixed(1) })}
            </>
          )}
        </span>
      )}
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  );
};

export default KpiCard;
