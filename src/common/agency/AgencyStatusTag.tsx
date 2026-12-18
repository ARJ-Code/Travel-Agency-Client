import { FC } from "react";
import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import { AgencyStatus } from "../../types/agency";

const statusColor: Record<AgencyStatus, string> = {
  Pending: "gold",
  Approved: "green",
  Rejected: "red",
};

// where an agency is in its approval
const AgencyStatusTag: FC<{ status: AgencyStatus }> = ({ status }) => {
  const { t } = useTranslation();
  return <Tag color={statusColor[status]}>{t(`agencyStatus.${status}`)}</Tag>;
};

export default AgencyStatusTag;
