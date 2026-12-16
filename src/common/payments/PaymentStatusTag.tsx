import { FC } from "react";
import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import { PaymentStatus } from "../../types/payments";

const colors: Record<PaymentStatus, string> = {
  Pending: "gold",
  Completed: "green",
  Failed: "red",
  Cancelled: "default",
  Refunded: "purple",
  PartiallyRefunded: "geekblue",
};

// where the payment of a reserve is, refunds included
const PaymentStatusTag: FC<{ status?: PaymentStatus }> = ({ status }) => {
  const { t } = useTranslation("payments");
  if (!status) return null;
  return <Tag color={colors[status]}>{t(`paymentStatus.${status}`)}</Tag>;
};

export default PaymentStatusTag;
