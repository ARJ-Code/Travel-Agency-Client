import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import { agencyPaymentMethods } from "../../../api/agency";
import PaymentMethodsCard from "../../../common/payments/PaymentMethodsCard";

// The cards the admin of the agency saved when paying the platform (its
// registration fee and settlements)
const PaymentMethodsAgency = () => {
  const { t } = useTranslation("payments");

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("methods.title")}</Typography.Title>
      </div>
      <PaymentMethodsCard
        className="m-10"
        controller={agencyPaymentMethods()}
        hint={t("methods.agencyHint")}
        empty={t("methods.agencyEmpty")}
        showTitle={false}
      />
    </div>
  );
};

export default PaymentMethodsAgency;
