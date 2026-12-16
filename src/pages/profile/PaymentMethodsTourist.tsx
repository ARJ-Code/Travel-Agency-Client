import { useTranslation } from "react-i18next";
import { paymentMethods } from "../../api/tourist";
import PaymentMethodsCard from "../../common/payments/PaymentMethodsCard";

// The payment methods the tourist saved in Stripe when paying its reserves
const PaymentMethodsTourist = () => {
  const { t } = useTranslation("payments");

  return (
    <div className="m-5">
      <PaymentMethodsCard
        className="m-10"
        controller={paymentMethods()}
        hint={t("methods.hint")}
        empty={t("methods.empty")}
      />
    </div>
  );
};

export default PaymentMethodsTourist;
