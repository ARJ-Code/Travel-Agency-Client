import { FC } from "react";
import { Card, Checkbox, Radio, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { SavedPaymentMethod } from "../../types/payments";

// the value of "pay with a new method" among the saved ones
export const NEW_PAYMENT_METHOD = "new";

export interface CheckoutPaymentProps {
  methods: SavedPaymentMethod[];
  // a saved method or NEW_PAYMENT_METHOD
  methodId: string;
  onMethod: (id: string) => void;
  saveMethod: boolean;
  onSaveMethod: (save: boolean) => void;
}

// How the cart is paid: a saved method (charged at once) or a new one in
// Stripe, which can be saved for the next payments.
const CheckoutPayment: FC<CheckoutPaymentProps> = ({
  methods,
  methodId,
  onMethod,
  saveMethod,
  onSaveMethod,
}) => {
  const { t } = useTranslation("cart");

  return (
    <Card title={t("checkout.payment")} className="checkout-section">
      {methods.length > 0 && (
        <Radio.Group
          className="payment-methods-choice"
          value={methodId}
          onChange={(e) => onMethod(e.target.value)}
        >
          {methods.map((method) => (
            <Radio key={method.id} value={method.id}>
              {method.label}
              {method.isDefault && (
                <Typography.Text type="secondary"> · {t("checkout.default")}</Typography.Text>
              )}
            </Radio>
          ))}
          <Radio value={NEW_PAYMENT_METHOD}>{t("checkout.newMethod")}</Radio>
        </Radio.Group>
      )}
      {methodId === NEW_PAYMENT_METHOD ? (
        <>
          <Typography.Paragraph type="secondary">{t("checkout.payWithStripe")}</Typography.Paragraph>
          <Checkbox checked={saveMethod} onChange={(e) => onSaveMethod(e.target.checked)}>
            {t("checkout.savePaymentMethod")}
          </Checkbox>
        </>
      ) : (
        <Typography.Paragraph type="secondary" className="mb-0">
          {t("checkout.chargedAtOnce")}
        </Typography.Paragraph>
      )}
    </Card>
  );
};

export default CheckoutPayment;
