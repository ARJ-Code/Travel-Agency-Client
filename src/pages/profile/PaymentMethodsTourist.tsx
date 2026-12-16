import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import { paymentMethods } from "../../api/tourist";
import PaymentMethodsCard from "../../common/payments/PaymentMethodsCard";

// The payment methods the tourist saved in Stripe when paying its reserves
const PaymentMethodsTourist = () => {
  const { t } = useTranslation("payments");

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("methods.title")}</Typography.Title>
      </div>
      <PaymentMethodsCard
        className="m-10"
        controller={paymentMethods()}
        hint={t("methods.hint")}
        empty={t("methods.empty")}
        showTitle={false}
      />
    </div>
  );
};

export default PaymentMethodsTourist;
