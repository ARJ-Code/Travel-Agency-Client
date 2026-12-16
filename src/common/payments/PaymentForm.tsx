import { FC, useState } from "react";
import { Alert, Button } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useTranslation } from "react-i18next";
import { ApiResponse } from "../../types/api";

export interface PaymentFormProps {
  // the button, with the amount
  payLabel: string;
  disabled?: boolean;
  onPaid: () => Promise<ApiResponse<unknown>>;
  onSuccess: () => void;
}

// The card (or another method of Stripe) inside <Elements>: Stripe.js confirms
// the payment (a redirect only for the methods that need one), then the API
// confirms it with onPaid; the error of either stays on the form.
const PaymentForm: FC<PaymentFormProps> = ({ payLabel, disabled, onPaid, onSuccess }) => {
  const { t } = useTranslation("payments");
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string>();

  const pay = async () => {
    if (!stripe || !elements) return;
    setPaying(true);
    setError(undefined);
    try {
      const { error: stripeError } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
        confirmParams: { return_url: window.location.href },
      });
      if (stripeError) {
        setError(stripeError.message ?? t("modal.failed"));
        return;
      }
      const response = await onPaid();
      if (!response.ok) {
        setError(response.message);
        return;
      }
      onSuccess();
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="payment-form">
      <PaymentElement />
      {error && <Alert className="payment-error" type="error" showIcon title={error} />}
      <Button
        type="primary"
        block
        size="large"
        icon={<LockOutlined />}
        loading={paying}
        disabled={!stripe || !elements || disabled}
        onClick={pay}
      >
        {payLabel}
      </Button>
    </div>
  );
};

export default PaymentForm;
