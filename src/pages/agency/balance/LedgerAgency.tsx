import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import LedgerTable from "./LedgerTable";

// Every movement of the money of the agency: sales, commissions, refunds and
// the settlement each one went into
const LedgerAgency = () => {
  const { t } = useTranslation("payments");

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("ledger.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <LedgerTable />
      </div>
    </div>
  );
};

export default LedgerAgency;
