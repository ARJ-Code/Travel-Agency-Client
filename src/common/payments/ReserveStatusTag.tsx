import { FC } from "react";
import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import { ReserveStatus } from "../../types/payments";

const colors: Record<ReserveStatus, string> = {
  PendingPayment: "gold",
  Confirmed: "green",
  Cancelled: "red",
  Expired: "default",
};

// where a reserve is: pending payment, confirmed, cancelled or expired
const ReserveStatusTag: FC<{ status?: ReserveStatus }> = ({ status }) => {
  const { t } = useTranslation("payments");
  if (!status) return null;
  return <Tag color={colors[status]}>{t(`reserveStatus.${status}`)}</Tag>;
};

export default ReserveStatusTag;
