import { FC } from "react";
import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import { SettlementStatus } from "../../types/settlements";

const colors: Record<SettlementStatus, string> = {
  PayoutPending: "gold",
  ChargePending: "volcano",
  Paid: "green",
  Closed: "default",
};

// where a settlement is: the platform has to pay it, the agency has to pay it,
// paid, or closed without money
const SettlementStatusTag: FC<{ status: SettlementStatus }> = ({ status }) => {
  const { t } = useTranslation("payments");
  return <Tag color={colors[status]}>{t(`settlementStatus.${status}`)}</Tag>;
};

export default SettlementStatusTag;
