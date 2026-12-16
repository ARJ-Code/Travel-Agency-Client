import { useContext, useState } from "react";
import { Button, Tooltip, Typography, message } from "antd";
import { CreditCardOutlined, FileTextOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { agencyBalance, agencyPaymentMethods, settlement } from "../../../api/agency";
import { Settlement } from "../../../types/settlements";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import { formatMoney } from "../../../common/format";
import { useAgencyApproval } from "../../../common/agency/approval";
import PaymentModal from "../../../common/payments/PaymentModal";
import { chargeStart } from "../../../common/payments/paymentChoice";
import DocumentButton from "../../../common/payments/DocumentButton";
import SettlementsTable from "../../../common/settlements/SettlementsTable";

// The settlements of the agency with the platform and their receipts; its
// admin pays the ones the agency owes with a saved method or a new card.
const SettlementsAgency = () => {
  const { t } = useTranslation("payments");
  const { user } = useContext(UserContext);
  const { setOverdue, agencyUser } = useAgencyApproval();
  // the settlement the agency owes, paid in the modal
  const [paying, setPaying] = useState<Settlement>();
  // reloads the table after a payment
  const [version, setVersion] = useState(0);

  const isAdmin = user?.role === Roles.AdminAgency;

  // a payment may end the overdue settlement that locked the panel
  const refreshOverdue = async () => {
    const response = await agencyBalance().get();
    if (response.ok && response.value && response.value.overdue !== !!agencyUser?.settlementOverdue)
      setOverdue(response.value.overdue);
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("settlements.title")}</Typography.Title>
      </div>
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
          refreshOverdue();
        }}
        onCancel={() => setPaying(undefined)}
      />
    </div>
  );
};

export default SettlementsAgency;
