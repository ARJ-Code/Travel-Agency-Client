import { FC, ReactNode, useContext, useState } from "react";
import { Button, Tooltip, Typography, message } from "antd";
import { FileTextOutlined, QrcodeOutlined, RollbackOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { reserveOnline, reserveTicket } from "../../../api/reserves";
import { Payment, Reserve, ReserveOnline, ReserveTicket } from "../../../types/reserves";
import { ApiResponse } from "../../../types/api";
import { CancellationResult, CancelReserveForm } from "../../../types/payments";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import { formatMoney } from "../../../common/format";
import DocumentButton from "../../../common/payments/DocumentButton";
import ReservesTable from "../../reserve/ReservesTable";
import RefundReserveForm, { RefundTarget } from "./RefundReserveForm";

const people = { select: ["id", "identityDocument", "name", "nationalityCode"] };
const packageInfo = { select: ["name", "isSingleOffer"] };
const paymentFields = ["price", "currency", "status", "refundedAmount", "provider"];

type Controller = ReturnType<typeof reserveOnline> | ReturnType<typeof reserveTicket>;

interface Refunding extends RefundTarget {
  cancel: (form: CancelReserveForm) => Promise<ApiResponse<CancellationResult>>;
  reload: () => void;
}

export interface ReservesAgencyProps {
  // the tickets sold at the counter of the agency, or the reserves online
  kind: "counter" | "online";
}

// The reserves of the agency, one kind per page: tickets sold at the agency or
// online reserves, with their state and payment, their receipts and tickets,
// and (its admin and managers) cancelling one with a refund.
const ReservesAgency: FC<ReservesAgencyProps> = ({ kind }) => {
  const { t } = useTranslation("agency");
  const { t: tp } = useTranslation("payments");
  const { user } = useContext(UserContext);
  const [refunding, setRefunding] = useState<Refunding>();

  const canRefund = user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency;

  const actions =
    (controller: Controller, online: boolean) =>
    (v: Reserve & { payment: Payment }, reload: () => void): ReactNode => (
      <>
        {v.status === "Confirmed" && (
          <DocumentButton
            label={tp("actions.ticket")}
            icon={<QrcodeOutlined />}
            download={() => controller.ticket(v.id)}
          />
        )}
        {(v.status === "Confirmed" || v.status === "Cancelled") && (
          <DocumentButton
            label={tp("actions.receipt")}
            icon={<FileTextOutlined />}
            download={() => controller.receipt(v.id)}
          />
        )}
        {canRefund && v.status === "Confirmed" && (
          <Tooltip title={tp("actions.refund")}>
            <Button
              type="text"
              danger
              icon={<RollbackOutlined />}
              aria-label={tp("actions.refundReserve", { name: v.package.name })}
              onClick={() => {
                setRefunding({
                  name: v.package.name,
                  max: Math.round((v.payment.price - (v.payment.refundedAmount ?? 0)) * 100) / 100,
                  currency: v.payment.currency,
                  online,
                  cancel: (form) => controller.cancel(v.id, form),
                  reload,
                });
              }}
            />
          </Tooltip>
        )}
      </>
    );

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>
          {t(kind === "counter" ? "reserves.ticketsSold" : "reserves.online")}
        </Typography.Title>
      </div>
      <div className="m-10">
        {kind === "counter" ? (
          <ReservesTable<ReserveTicket>
            title={t("reserves.ticketsSold")}
            exportResource="ReserveTicket"
            get={reserveTicket().get}
            expand={{
              user: { select: ["name", "email"] },
              userIdentities: people,
              payment: {
                select: paymentFields,
                expand: { userIdentity: { select: ["name"] } },
              },
              package: packageInfo,
            }}
            actions={actions(reserveTicket(), false)}
            columns={[
              {
                title: t("reserves.tourist"),
                key: "tourist",
                render: (v: ReserveTicket) => v.payment.userIdentity.name,
              },
              {
                title: t("reserves.soldBy"),
                key: "seller",
                render: (v: ReserveTicket) => `${v.user.name} (${v.user.email})`,
              },
            ]}
          />
        ) : (
          <ReservesTable<ReserveOnline>
            title={t("reserves.online")}
            exportResource="ReserveTourist"
            get={reserveOnline().get}
            expand={{
              user: { select: ["name", "email"] },
              userIdentities: people,
              payment: { select: paymentFields },
              package: packageInfo,
            }}
            actions={actions(reserveOnline(), true)}
            columns={[
              {
                title: t("reserves.tourist"),
                key: "tourist",
                render: (v: ReserveOnline) => `${v.user.name} (${v.user.email})`,
              },
            ]}
          />
        )}
      </div>

      <RefundReserveForm
        target={refunding}
        onCancel={() => setRefunding(undefined)}
        onOk={async (form) => {
          const target = refunding!;
          const response = await target.cancel(form);
          if (response.ok) {
            const result = response.value!;
            message.success(
              tp("refund.done", { amount: formatMoney(result.refundAmount, result.currency) })
            );
            setRefunding(undefined);
            target.reload();
          }
          return response;
        }}
      />
    </div>
  );
};

export default ReservesAgency;
