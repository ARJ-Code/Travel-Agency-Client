import { FC, ReactNode, useContext, useEffect, useState } from "react";
import { Alert, Modal, Spin, Typography } from "antd";
import { Elements } from "@stripe/react-stripe-js";
import { useTranslation } from "react-i18next";
import { ApiResponse } from "../../types/api";
import { formatMoney } from "../format";
import { useIsMobile } from "../responsive";
import { ThemeModeContext } from "../../context/ThemeModeContext";
import { stripeKey, stripeOf } from "./stripe";
import HoldCountdown from "./HoldCountdown";
import PaymentForm from "./PaymentForm";

export interface PaymentModalProps {
  // open with the clientSecret of the payment (a PaymentIntent of Stripe)
  clientSecret?: string | null;
  title: string;
  amount: number;
  currency: string;
  // a reserve holds its places until then
  expiresAt?: string | null;
  description?: ReactNode;
  // after Stripe.js accepted the payment: the confirmation of the API
  onPaid: () => Promise<ApiResponse<unknown>>;
  // the API confirmed it
  onSuccess: () => void;
  onCancel: () => void;
}

// The payment of anything the platform charges with Stripe (a reserve, the
// registration fee, a settlement): the amount, the countdown of the hold, and
// the PaymentElement of Stripe with a pay button. Without a publishable key it
// says that online payments are not configured.
const PaymentModal: FC<PaymentModalProps> = ({
  clientSecret,
  title,
  amount,
  currency,
  expiresAt,
  description,
  onPaid,
  onSuccess,
  onCancel,
}) => {
  const { t } = useTranslation("payments");
  const isMobile = useIsMobile();
  const { mode } = useContext(ThemeModeContext);
  // undefined while loading, null when there is no key
  const [key, setKey] = useState<string | null>();
  const [expired, setExpired] = useState(false);
  const open = !!clientSecret;

  useEffect(() => {
    if (!open) return;
    let active = true;
    stripeKey().then((value) => {
      if (active) setKey(value);
    });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (open) setExpired(false);
  }, [open, clientSecret]);

  const money = formatMoney(amount, currency);

  return (
    <Modal
      open={open}
      title={title}
      footer={null}
      width={isMobile ? "100%" : 520}
      className={`payment-modal ${isMobile ? "form-modal-mobile" : ""}`}
      onCancel={onCancel}
      destroyOnHidden
      maskClosable={false}
    >
      <div className="payment-summary">
        <span className="payment-amount">{money}</span>
        {expiresAt && <HoldCountdown expiresAt={expiresAt} onExpired={() => setExpired(true)} />}
      </div>
      {description && <Typography.Paragraph type="secondary">{description}</Typography.Paragraph>}
      {key === undefined ? (
        <div className="payment-loading">
          <Spin />
        </div>
      ) : key === null ? (
        <Alert type="warning" showIcon title={t("modal.notConfigured")} />
      ) : (
        <Elements
          key={clientSecret}
          stripe={stripeOf(key)}
          options={{
            clientSecret: clientSecret!,
            appearance: {
              theme: mode === "dark" ? "night" : "stripe",
              variables: { colorPrimary: "#0e1e45", borderRadius: "8px" },
            },
          }}
        >
          <PaymentForm
            payLabel={t("modal.pay", { amount: money })}
            disabled={expired}
            onPaid={onPaid}
            onSuccess={onSuccess}
          />
        </Elements>
      )}
      <Typography.Paragraph type="secondary" className="payment-secure">
        {t("modal.secure")}
      </Typography.Paragraph>
    </Modal>
  );
};

export default PaymentModal;
