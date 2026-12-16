import { useContext, useEffect, useEffectEvent, useState } from "react";
import {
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
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { agencyBalance } from "../../../api/agency";
import { Balance } from "../../../types/settlements";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import { formatMoney } from "../../../common/format";
import { useAgencyApproval } from "../../../common/agency/approval";
import MySpin from "../../../layout/MySpin";
import PayoutAccountForm from "./PayoutAccountForm";

// The money of the agency with the platform, for its admin and managers: what
// is not settled yet by currency, the commissions and the payout account. Its
// admin asks for a settlement and changes the payout account. The settlements,
// the movements and the payment methods are other pages of Finance (an overdue
// settlement is told by the banner of the panel).
const BalanceAgency = () => {
  const { t } = useTranslation("payments");
  const { user } = useContext(UserContext);
  const { setOverdue, agencyUser } = useAgencyApproval();
  const [balance, setBalance] = useState<Balance>();
  const [editingAccount, setEditingAccount] = useState(false);
  const [requesting, setRequesting] = useState(false);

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
    </div>
  );
};

export default BalanceAgency;
