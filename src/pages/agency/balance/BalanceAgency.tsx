import { useContext, useEffect, useEffectEvent, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Empty,
  Popconfirm,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import { CreditCardOutlined, FileTextOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { agencyBalance, agencyPaymentMethods, settlement } from "../../../api/agency";
import { Balance, Settlement } from "../../../types/settlements";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import { formatMoney } from "../../../common/format";
import { useAgencyApproval } from "../../../common/agency/approval";
import PaymentModal from "../../../common/payments/PaymentModal";
import { chargeStart } from "../../../common/payments/paymentChoice";
import PaymentMethodsCard from "../../../common/payments/PaymentMethodsCard";
import DocumentButton from "../../../common/payments/DocumentButton";
import SettlementsTable from "../../../common/settlements/SettlementsTable";
import MySpin from "../../../layout/MySpin";
import LedgerTable from "./LedgerTable";
import PayoutAccountForm from "./PayoutAccountForm";

// The money of the agency with the platform, for its admin and managers: what
// is not settled yet by currency, the commissions, the payout account, the
// settlements (the agency pays the ones it owes with a saved method or a new
// card) and every movement. Its admin asks for a settlement, changes the
// payout account and manages the saved payment methods.
const BalanceAgency = () => {
  const { t } = useTranslation("payments");
  const { user } = useContext(UserContext);
  const { setOverdue, agencyUser } = useAgencyApproval();
  const [balance, setBalance] = useState<Balance>();
  const [editingAccount, setEditingAccount] = useState(false);
  const [requesting, setRequesting] = useState(false);
  // the settlement the agency owes, paid in the modal
  const [paying, setPaying] = useState<Settlement>();
  // reloads the tables after a payment
  const [version, setVersion] = useState(0);

  const isAdmin = user?.role === Roles.AdminAgency;

  const load = async () => {
    const response = await agencyBalance().get();
    if (!response.ok || !response.value) {
      message.error(response.message);
      return;
    }
    setBalance(response.value);
    if (response.value.overdue !== !!agencyUser?.settlementOverdue) setOverdue(response.value.overdue);
  };

  const onStart = useEffectEvent(load);
  useEffect(() => {
    onStart();
  }, []);

  const request = async () => {
    setRequesting(true);
    const response = await agencyBalance().requestSettlement();
    setRequesting(false);
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    message.success(t("balance.requested"));
    load();
  };

  if (!balance) return <MySpin loading />;

  const account = balance.payoutAccount;

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("balance.title")}</Typography.Title>
      </div>

      {balance.overdue && (
        <Alert
          className="m-10"
          type="error"
          showIcon
          title={t("overdue.title")}
          description={t(isAdmin ? "overdue.text" : "overdue.textMember")}
        />
      )}

      <div className="balance-grid m-10">
        <Card
          title={t("balance.summary")}
          extra={
            isAdmin && (
              <Popconfirm
                title={t("balance.requestConfirm")}
                onConfirm={request}
                disabled={!!balance.settlementRequestedAt}
              >
                <Button
                  type="primary"
                  loading={requesting}
                  disabled={!!balance.settlementRequestedAt}
                >
                  {t("balance.request")}
                </Button>
              </Popconfirm>
            )
          }
        >
          {balance.balances.length === 0 ? (
            <Empty description={t("balance.empty")} />
          ) : (
            balance.balances.map((b) => (
              <div key={b.currency} className="balance-currency">
                <span className="balance-amount">{formatMoney(b.unsettled, b.currency)}</span>
                <Typography.Text type="secondary">
                  {t(b.unsettled < 0 ? "balance.youOwe" : "balance.owedToYou")}
                </Typography.Text>
                <Descriptions size="small" column={1}>
                  <Descriptions.Item label={t("balance.payoutPending")}>
                    {formatMoney(b.payoutPending, b.currency)}
                  </Descriptions.Item>
                  <Descriptions.Item label={t("balance.chargePending")}>
                    {formatMoney(b.chargePending, b.currency)}
                  </Descriptions.Item>
                </Descriptions>
              </div>
            ))
          )}
          <Typography.Paragraph type="secondary" className="mb-0">
            {t("balance.rates", { online: balance.rates.online, counter: balance.rates.counter })}
          </Typography.Paragraph>
          {balance.settlementRequestedAt && (
            <Typography.Paragraph type="secondary" className="mb-0">
              {t("balance.requestedAt", {
                date: dayjs(balance.settlementRequestedAt).format("YYYY-MM-DD HH:mm"),
              })}
            </Typography.Paragraph>
          )}
        </Card>

        <Card
          title={t("payout.title")}
          extra={
            isAdmin && (
              <Button onClick={() => setEditingAccount(true)}>
                {account ? t("payout.change") : t("payout.set")}
              </Button>
            )
          }
        >
          {account ? (
            <Descriptions size="small" column={1}>
              <Descriptions.Item label={t("payout.holder")}>{account.holder}</Descriptions.Item>
              <Descriptions.Item label={t("payout.bank")}>{account.bank}</Descriptions.Item>
              <Descriptions.Item label={t("payout.accountNumber")}>
                {account.accountNumber}
              </Descriptions.Item>
              <Descriptions.Item label={t("payout.currency")}>{account.currency}</Descriptions.Item>
              <Descriptions.Item label={t("payout.state")}>
                {account.verified ? (
                  <Tag color="green">{t("payout.verified")}</Tag>
                ) : (
                  <Tooltip title={t("payout.unverifiedHint")}>
                    <Tag color="gold">{t("payout.unverified")}</Tag>
                  </Tooltip>
                )}
              </Descriptions.Item>
            </Descriptions>
          ) : (
            <Empty description={t("payout.none")} />
          )}
        </Card>
      </div>

      {isAdmin && (
        <div className="m-10">
          {/* reloaded after a payment, which may have saved a card */}
          <PaymentMethodsCard
            key={version}
            controller={agencyPaymentMethods()}
            hint={t("methods.agencyHint")}
            empty={t("methods.agencyEmpty")}
          />
        </div>
      )}

      <div className="m-10">
        <SettlementsTable
          title={t("settlements.title")}
          version={version}
          actions={(v) => (
            <>
              {isAdmin && v.status === "ChargePending" && (
                <Tooltip title={t("settlements.pay")}>
                  <Button
                    type="text"
                    className="reserve-pay"
                    icon={<CreditCardOutlined />}
                    aria-label={t("settlements.payAmount", {
                      amount: formatMoney(-v.amount, v.currency),
                    })}
                    onClick={() => setPaying(v)}
                  />
                </Tooltip>
              )}
              <DocumentButton
                label={t("actions.receipt")}
                icon={<FileTextOutlined />}
                download={() => settlement().receipt(v.id)}
              />
            </>
          )}
        />
      </div>
      <div className="m-10">
        <LedgerTable version={version} />
      </div>

      <PayoutAccountForm
        open={editingAccount}
        account={account}
        onCancel={() => setEditingAccount(false)}
        onOk={async (form) => {
          const response = await agencyBalance().setPayoutAccount(form);
          if (response.ok) {
            message.success(
              response.value?.verified ? t("payout.savedVerified") : t("payout.saved")
            );
            setEditingAccount(false);
            load();
          }
          return response;
        }}
      />
      <PaymentModal
        open={!!paying}
        title={t("settlements.payTitle")}
        amount={paying ? -paying.amount : 0}
        currency={paying?.currency ?? "USD"}
        methods={() => agencyPaymentMethods().get()}
        // each payment cancels the previous pending one in the API
        create={async (options) =>
          chargeStart(await agencyBalance().paySettlement(paying!.id, options))
        }
        onPaid={() => agencyBalance().confirmSettlement(paying!.id)}
        onSuccess={() => {
          setPaying(undefined);
          message.success(t("settlements.paid"));
          setVersion((x) => x + 1);
          load();
        }}
        onCancel={() => setPaying(undefined)}
      />
    </div>
  );
};

export default BalanceAgency;
