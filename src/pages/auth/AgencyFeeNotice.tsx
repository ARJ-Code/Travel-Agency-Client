import { useEffect, useState } from "react";
import { Alert } from "antd";
import { useTranslation } from "react-i18next";
import { agencyFee } from "../../api/agency";
import { AgencyFee } from "../../types/agency";
import { formatMoney } from "../../common/format";

// what registering an agency costs, before registering it: paid once the
// platform approves the agency
const AgencyFeeNotice = () => {
  const { t } = useTranslation("auth");
  const [fee, setFee] = useState<AgencyFee>();

  useEffect(() => {
    agencyFee()
      .get()
      .then((response) => {
        if (response.ok && response.value?.currency) setFee(response.value);
      });
  }, []);

  if (!fee) return null;

  return (
    <Alert
      className="auth-alert"
      type="info"
      showIcon
      title={t("agencyRegister.fee", { fee: formatMoney(fee.amount, fee.currency) })}
      description={t("agencyRegister.feeHint")}
    />
  );
};

export default AgencyFeeNotice;
