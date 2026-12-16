import { FC, useState } from "react";
import { Alert, Button, Checkbox, Radio, Typography } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useTranslation } from "react-i18next";
import { ApiResponse } from "../../types/api";
import { PaymentOptions, PaymentStart, SavedPaymentMethod } from "../../types/payments";
import { NEW_CARD } from "./paymentChoice";

export interface PaymentFormProps {
  // the button, with the amount
  payLabel: string;
  disabled?: boolean;
  // the saved methods of the payer ([] for an existing payment)
  methods: SavedPaymentMethod[];
  // a saved method or NEW_CARD
  choice: string;
  onChoice: (choice: string) => void;
  save: boolean;
  onSave: (save: boolean) => void;
  // an existing payment: Elements already has its clientSecret, only a new card
  existing?: boolean;
  // a payment already started and not paid (createOnce): a retry confirms it
  // with a new card, saved as it was asked when it started
  started?: string;
  onStarted?: (clientSecret: string) => void;
  create?: (options: PaymentOptions) => Promise<PaymentStart>;
  // after Stripe.js accepted the payment: the confirmation of the API
  onPaid: () => Promise<ApiResponse<unknown>>;
  onSuccess: () => void;
}

// The choice of the payment inside <Elements>: a saved method (create charges
// it; Stripe.js completes its 3D Secure if it asks for it) or a new card in the
// PaymentElement (submitted, then create gives the clientSecret that Stripe.js
// confirms). Then the API confirms it with onPaid; any error stays on the form
// to try again.
const PaymentForm: FC<PaymentFormProps> = ({
  payLabel,
  disabled,
  methods,
  choice,
  onChoice,
  save,
  onSave,
  existing,
  started,
  onStarted,
  create,
  onPaid,
  onSuccess,
}) => {
  const { t } = useTranslation("payments");
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string>();

  const newCard = existing || !!started || choice === NEW_CARD;

  const pay = async () => {
    if (!stripe || !elements) return;
    setPaying(true);
    setError(undefined);
    const fail = (reason?: string) => setError(reason || t("modal.failed"));
    const confirm = async () => {
      const response = await onPaid();
      if (!response.ok) return fail(response.message);
      onSuccess();
    };
    const confirmParams = { return_url: window.location.href };

    try {
      // an existing payment: Elements has its clientSecret
      if (existing) {
        const { error: stripeError } = await stripe.confirmPayment({
          elements,
          redirect: "if_required",
          confirmParams,
        });
        if (stripeError) return fail(stripeError.message);
        return await confirm();
      }

      // a saved method: charged by the API, 3D Secure by Stripe.js
      if (!newCard) {
        const response = await create!({ paymentMethodId: choice, savePaymentMethod: false });
        if (!response.ok) return fail(response.message);
        if (response.paid) return onSuccess();
        if (!response.clientSecret) return fail();
        onStarted?.(response.clientSecret);
        const { error: stripeError } = await stripe.handleNextAction({
          clientSecret: response.clientSecret,
        });
        if (stripeError) return fail(stripeError.message);
        return await confirm();
      }

      // a new card: checked by Elements before the payment is made
      const { error: submitError } = await elements.submit();
      if (submitError) return fail(submitError.message);
      let clientSecret = started;
      if (!clientSecret) {
        const response = await create!({ savePaymentMethod: save });
        if (!response.ok) return fail(response.message);
        if (response.paid) return onSuccess();
        if (!response.clientSecret) return fail();
        clientSecret = response.clientSecret;
        onStarted?.(clientSecret);
      }
      const { error: stripeError } = await stripe.confirmPayment({
        elements,
        clientSecret,
        redirect: "if_required",
        confirmParams,
      });
      if (stripeError) return fail(stripeError.message);
      await confirm();
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="payment-form">
      {!existing && methods.length > 0 && (
        <Radio.Group
          className="payment-methods-choice"
          value={started ? NEW_CARD : choice}
          disabled={paying}
          onChange={(e) => {
            setError(undefined);
            onChoice(e.target.value);
          }}
        >
          {methods.map((method) => (
            <Radio key={method.id} value={method.id} disabled={!!started}>
              {method.label}
              {method.isDefault && (
                <Typography.Text type="secondary"> · {t("methods.default")}</Typography.Text>
              )}
            </Radio>
          ))}
          <Radio value={NEW_CARD}>{t("modal.newCard")}</Radio>
        </Radio.Group>
      )}
      {started && <Alert type="info" showIcon title={t("modal.retryNewCard")} />}
      {newCard && (
        <>
          <PaymentElement />
          {!existing && (
            <Checkbox
              checked={save}
              disabled={!!started || paying}
              onChange={(e) => onSave(e.target.checked)}
            >
              {t("modal.saveCard")}
            </Checkbox>
          )}
        </>
      )}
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
