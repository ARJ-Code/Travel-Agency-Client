import { useRef, useState } from "react";
import { Button, Tooltip, Typography, message } from "antd";
import {
  CloseCircleOutlined,
  CreditCardOutlined,
  FileTextOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { reserveOnline } from "../../api/reserves";
import { ReserveOnline } from "../../types/reserves";
import { ReserveResult } from "../../types/payments";
import { packageDates } from "../../common/packages/functions";
import { offerDateLabels } from "../../common/offers/functions";
import PaymentModal from "../../common/payments/PaymentModal";
import DocumentButton from "../../common/payments/DocumentButton";
import ReservesTable from "./ReservesTable";
import CancelReserveModal from "./CancelReserveModal";

const format = "DD MMM YYYY, HH:mm";

// the dates of the trip: the ones of the package, or the one chosen for a
// package without dates
const tripDates = (v: ReserveOnline) =>
  v.travelDate
    ? { start: dayjs(v.travelDate).format(format), end: "" }
    : offerDateLabels(packageDates(v.package), format);

// The reserves of the logged tourist (the API gives only theirs), with their
// state and payment: pay the ones pending payment, cancel a confirmed one
// (with the refund of its policy), and download receipts and tickets.
const ReservesTourist = () => {
  const { t } = useTranslation("reserve");
  const { t: tp } = useTranslation("payments");
  const [paying, setPaying] = useState<ReserveResult>();
  const [cancelling, setCancelling] = useState<string>();
  // the reload of the table, for after paying or cancelling
  const reloadRef = useRef<() => void>(() => {});

  const resume = async (reserve: ReserveOnline, reload: () => void) => {
    reloadRef.current = reload;
    const response = await reserveOnline().payment(reserve.id);
    if (response.ok && response.value) setPaying(response.value);
    else {
      message.error(response.message);
      reload();
    }
  };

  const actions = (v: ReserveOnline, reload: () => void) => {
    const pending =
      v.status === "PendingPayment" && (!v.expiresAt || dayjs(v.expiresAt).isAfter(dayjs()));

    return (
      <>
        {pending && (
          <Tooltip title={tp("actions.pay")}>
            <Button
              type="text"
              className="reserve-pay"
              icon={<CreditCardOutlined />}
              aria-label={tp("actions.payReserve", { name: v.package.name })}
              onClick={() => resume(v, reload)}
            />
          </Tooltip>
        )}
        {v.status === "Confirmed" && (
          <>
            <DocumentButton
              label={tp("actions.ticket")}
              icon={<QrcodeOutlined />}
              download={() => reserveOnline().ticket(v.id)}
            />
            <Tooltip title={tp("actions.cancel")}>
              <Button
                type="text"
                danger
                icon={<CloseCircleOutlined />}
                aria-label={tp("actions.cancelReserve", { name: v.package.name })}
                onClick={() => {
                  reloadRef.current = reload;
                  setCancelling(v.id);
                }}
              />
            </Tooltip>
          </>
        )}
        {(v.status === "Confirmed" || v.status === "Cancelled") && (
          <DocumentButton
            label={tp("actions.receipt")}
            icon={<FileTextOutlined />}
            download={() => reserveOnline().receipt(v.id)}
          />
        )}
      </>
    );
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("tourist.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <ReservesTable<ReserveOnline>
          exportResource="ReserveTourist"
          title={t("tourist.title")}
          get={reserveOnline().get}
          expand={{
            payment: { select: ["price", "currency", "status", "refundedAmount", "provider"] },
            userIdentities: {
              select: ["id", "identityDocument", "name", "nationalityCode"],
            },
            package: {
              select: ["name", "isSingleOffer"],
              expand: ["excursionOffers", "flightOffers", "hotelOffers"],
            },
          }}
          actions={actions}
          columns={[
            {
              title: t("tourist.from"),
              key: "startDate",
              render: (v: ReserveOnline) => tripDates(v).start,
            },
            {
              title: t("tourist.to"),
              key: "endDate",
              render: (v: ReserveOnline) => tripDates(v).end,
            },
          ]}
        />
      </div>

      <PaymentModal
        clientSecret={paying?.clientSecret}
        title={tp("reserve.title")}
        amount={paying?.amount ?? 0}
        currency={paying?.currency ?? "USD"}
        expiresAt={paying?.expiresAt}
        description={tp("reserve.description")}
        onPaid={() => reserveOnline().confirm(paying!.id)}
        onSuccess={() => {
          setPaying(undefined);
          message.success(tp("reserve.paid"));
          reloadRef.current();
        }}
        onCancel={() => setPaying(undefined)}
      />
      <CancelReserveModal
        reserveId={cancelling}
        onClose={() => setCancelling(undefined)}
        onCancelled={() => {
          setCancelling(undefined);
          reloadRef.current();
        }}
      />
    </div>
  );
};

export default ReservesTourist;
