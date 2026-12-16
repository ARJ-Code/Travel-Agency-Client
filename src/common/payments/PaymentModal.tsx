import { FC, ReactNode, useContext, useEffect, useState } from "react";
import { Alert, Modal, Spin, Typography } from "antd";
import { Elements } from "@stripe/react-stripe-js";
import { StripeElementsOptions } from "@stripe/stripe-js";
import { useTranslation } from "react-i18next";
import { ApiResponse } from "../../types/api";
import { PaymentOptions, PaymentStart, SavedPaymentMethod } from "../../types/payments";
import { formatMoney } from "../format";
import { useIsMobile } from "../responsive";
import { ThemeModeContext } from "../../context/ThemeModeContext";
import { stripeKey, stripeOf } from "./stripe";
import { toMinorUnits } from "./minorUnits";
import { NEW_CARD, defaultChoice } from "./paymentChoice";
import HoldCountdown from "./HoldCountdown";
import PaymentForm from "./PaymentForm";

export interface PaymentModalProps {
  // a new payment, made by create when the payer chooses how to pay
  open?: boolean;
  // an existing payment (a PaymentIntent of Stripe) instead: it opens the
  // modal and is paid with a new card
  clientSecret?: string | null;
  title: string;
  amount: number;
  currency: string;
  // a reserve holds its places until then
  expiresAt?: string | null;
  description?: ReactNode;
  // the saved methods of the payer, offered first (the default one chosen)
  methods?: () => Promise<ApiResponse<SavedPaymentMethod[]>>;
  // makes the payment with a saved method or for a new card
  create?: (options: PaymentOptions) => Promise<PaymentStart>;
  // create runs once (the checkout makes the reserves): once it gave a
  // payment, a retry confirms that one with a new card
  createOnce?: boolean;
  // after Stripe.js accepted the payment: the confirmation of the API
  onPaid: () => Promise<ApiResponse<unknown>>;
  // paid and confirmed
  onSuccess: () => void;
  onCancel: () => void;
}

// The payment of anything the platform charges with Stripe (the cart, the
// registration fee, a settlement): the amount, the countdown of the hold, the
// saved methods of the payer and "add a new card", the PaymentElement of
// Stripe (deferred: it shows before the payment exists) with "save this card",
// and a pay button. Without a publishable key it says that online payments
// are not configured.
const PaymentModal: FC<PaymentModalProps> = ({
  open: openNew,
  clientSecret,
  title,
  amount,
  currency,
  expiresAt,
  description,
  methods: loadMethods,
  create,
  createOnce,
  onPaid,
  onSuccess,
  onCancel,
}) => {
  const { t } = useTranslation("payments");
  const isMobile = useIsMobile();
  const { mode } = useContext(ThemeModeContext);
  const existing = !!clientSecret;
  const open = existing || !!openNew;
  // undefined while loading, null when there is no key
  const [key, setKey] = useState<string | null>();
  const [methods, setMethods] = useState<SavedPaymentMethod[]>();
  const [choice, setChoice] = useState(NEW_CARD);
  const [save, setSave] = useState(false);
  // the payment create gave and was not paid yet (createOnce), and whether it
  // saves the card: the Elements must say the same
  const [started, setStarted] = useState<{ clientSecret: string; save: boolean }>();
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setKey(undefined);
    setMethods(undefined);
    setStarted(undefined);
    setSave(false);
    setExpired(false);
    Promise.all([
      stripeKey(),
      !existing && loadMethods ? loadMethods() : Promise.resolve(undefined),
    ]).then(([value, saved]) => {
      if (!active) return;
      const list = saved?.ok ? (saved.value ?? []) : [];
      setKey(value);
      setMethods(list);
      setChoice(defaultChoice(list));
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, clientSecret]);

  const money = formatMoney(amount, currency);
  const appearance: StripeElementsOptions["appearance"] = {
    theme: mode === "dark" ? "night" : "stripe",
    variables: { colorPrimary: "#0e1e45", borderRadius: "8px" },
  };
  const saveCard = started ? started.save : choice === NEW_CARD && save;
  const options: StripeElementsOptions = existing
    ? { clientSecret: clientSecret!, appearance }
    : {
        mode: "payment",
        amount: toMinorUnits(amount, currency),
        currency: currency.toLowerCase(),
        // the PaymentIntent is made with setup_future_usage exactly then
        setupFutureUsage: saveCard ? "on_session" : null,
        appearance,
      };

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
      {key === undefined || methods === undefined ? (
        <div className="payment-loading">
          <Spin />
        </div>
      ) : key === null ? (
        <Alert type="warning" showIcon title={t("modal.notConfigured")} />
      ) : (
        <Elements key={clientSecret ?? "new"} stripe={stripeOf(key)} options={options}>
          <PaymentForm
            payLabel={t("modal.pay", { amount: money })}
            disabled={expired}
            methods={methods}
            choice={choice}
            onChoice={setChoice}
            save={saveCard}
            onSave={setSave}
            existing={existing}
            started={started?.clientSecret}
            onStarted={
              createOnce
                ? (secret) => setStarted({ clientSecret: secret, save: saveCard })
                : undefined
            }
            create={create}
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
