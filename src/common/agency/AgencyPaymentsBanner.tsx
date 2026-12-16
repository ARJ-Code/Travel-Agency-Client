import { useEffect, useEffectEvent, useState } from "react";
import { Alert, Button, Space, message } from "antd";
import { CreditCardOutlined } from "@ant-design/icons";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { agency, agencyBalance, agencyFeePayment, agencyPaymentMethods } from "../../api/agency";
import { Roles } from "../../types/auth";
import { PaymentOptions, PaymentStart } from "../../types/payments";
import { formatMoney } from "../format";
import PaymentModal from "../payments/PaymentModal";
import { chargeStart } from "../payments/paymentChoice";
import { useAgencyApproval } from "./approval";

// how often the panel asks whether the fee was paid (by the admin, elsewhere)
const REFRESH_MS = 30_000;

// The top of the agency panel of an approved agency that owes the platform:
// its registration fee (its admin pays it here with Stripe and the panel
// unlocks at once; it picks a saved method or a new card in the modal) or a settlement not paid in time (paid from Finance > Settlements).
// The admin and managers ask for the balance to know whether one is overdue.
const AgencyPaymentsBanner = () => {
  const { t } = useTranslation("payments");
  const { pathname } = useLocation();
  const { agencyUser, approved, feePending, overdue, setFeePaid, setOverdue, refresh } =
    useAgencyApproval();
  // the fee being paid in the modal
  const [paying, setPaying] = useState<{ amount: number; currency: string }>();
  const [starting, setStarting] = useState(false);

  const role = agencyUser?.role;
  const isAdmin = role === Roles.AdminAgency;
  const isManager = isAdmin || role === Roles.ManagerAgency;

  // a settlement overdue blocks the writes: the balance says so
  const onBalance = useEffectEvent(async () => {
    const response = await agencyBalance().get();
    if (response.ok && response.value && response.value.overdue !== !!agencyUser?.settlementOverdue)
      setOverdue(response.value.overdue);
  });
  useEffect(() => {
    if (!approved || feePending || !isManager) return;
    onBalance();
    window.addEventListener("focus", onBalance);
    return () => window.removeEventListener("focus", onBalance);
  }, [approved, feePending, isManager]);

  const onRefresh = useEffectEvent(() => {
    refresh();
  });
  useEffect(() => {
    if (!feePending) return;
    const timer = window.setInterval(onRefresh, REFRESH_MS);
    window.addEventListener("focus", onRefresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onRefresh);
    };
  }, [feePending]);

  if (!agencyUser || !approved || (!feePending && !overdue)) return null;

  // the modal with the fee of the login, or of the profile when the login has none
  const payFee = async () => {
    if (agencyUser.registrationFee != null && agencyUser.currency) {
      setPaying({ amount: agencyUser.registrationFee, currency: agencyUser.currency });
      return;
    }
    setStarting(true);
    const response = await agency().me();
    setStarting(false);
    if (response.ok && response.value)
      // a pending fee always has an amount; the API takes USD without currency
      setPaying({
        amount: response.value.registrationFee ?? 0,
        currency: response.value.currency ?? "USD",
      });
    else message.error(response.message);
  };

  // each payment cancels the previous pending one in the API
  const create = async (options: PaymentOptions): Promise<PaymentStart> => {
    const response = await agencyFeePayment().create(options);
    // 409: nothing to pay any more
    if (response.status === 409) {
      message.error(response.message);
      setPaying(undefined);
      refresh();
    }
    return chargeStart(response);
  };

  if (feePending) {
    const fee =
      agencyUser.registrationFee != null && agencyUser.currency
        ? formatMoney(agencyUser.registrationFee, agencyUser.currency)
        : undefined;

    return (
      <>
        <Alert
          className="agency-approval-banner"
          type="warning"
          showIcon
          title={t("fee.title", { name: agencyUser.agencyName })}
          description={
            <>
              <p>{fee ? t("fee.textAmount", { fee }) : t("fee.text")}</p>
              {!isAdmin && <p>{t("fee.member")}</p>}
            </>
          }
          action={
            isAdmin && (
              <Button
                type="primary"
                size="small"
                icon={<CreditCardOutlined />}
                loading={starting}
                onClick={payFee}
              >
                {t("fee.pay")}
              </Button>
            )
          }
        />
        <PaymentModal
          open={!!paying}
          title={t("fee.payTitle")}
          amount={paying?.amount ?? 0}
          currency={paying?.currency ?? "USD"}
          description={t("fee.payDescription")}
          methods={() => agencyPaymentMethods().get()}
          create={create}
          onPaid={() => agencyFeePayment().confirm()}
          onSuccess={() => {
            setPaying(undefined);
            message.success(t("fee.paid"));
            setFeePaid();
          }}
          onCancel={() => setPaying(undefined)}
        />
      </>
    );
  }

  return (
    <Alert
      className="agency-approval-banner"
      type="error"
      showIcon
      title={t("overdue.title")}
      description={<p>{t(isAdmin ? "overdue.text" : "overdue.textMember")}</p>}
      action={
        isManager &&
        pathname !== "/agency/finance/settlements" && (
          <Space orientation="vertical">
            <Link to="/agency/finance/settlements">
              <Button size="small">{t("overdue.toBalance")}</Button>
            </Link>
          </Space>
        )
      }
    />
  );
};

export default AgencyPaymentsBanner;
