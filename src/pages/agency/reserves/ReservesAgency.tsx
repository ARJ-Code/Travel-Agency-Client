import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import { reserveOnline, reserveTicket } from "../../../api/reserves";
import { ReserveOnline, ReserveTicket } from "../../../types/reserves";
import ReservesTable from "../../reserve/ReservesTable";

// only the last digits of a card are shown
const maskCard = (card?: string) => (card ? `•••• ${card.slice(-4)}` : "");

const people = { select: ["id", "identityDocument", "name", "nationality"] };
const packageInfo = { select: ["name", "isSingleOffer"] };

// the reserves of the agency: tickets sold at the agency and online reserves
const ReservesAgency = () => {
  const { t } = useTranslation("agency");

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("reserves.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <ReservesTable<ReserveTicket>
          title={t("reserves.ticketsSold")}
          get={reserveTicket().get}
          expand={{
            user: { select: ["name", "email"] },
            userIdentities: people,
            payment: {
              select: ["price", "currency"],
              expand: { userIdentity: { select: ["name"] } },
            },
            package: packageInfo,
          }}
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
      </div>
      <div className="m-10">
        <ReservesTable<ReserveOnline>
          title={t("reserves.online")}
          get={reserveOnline().get}
          expand={{
            user: { select: ["name", "email"] },
            userIdentities: people,
            payment: { select: ["price", "currency", "creditCard"] },
            package: packageInfo,
          }}
          columns={[
            {
              title: t("reserves.tourist"),
              key: "tourist",
              render: (v: ReserveOnline) => `${v.user.name} (${v.user.email})`,
            },
            {
              title: t("reserves.card"),
              key: "creditCard",
              render: (v: ReserveOnline) => maskCard(v.payment.creditCard),
            },
          ]}
        />
      </div>
    </div>
  );
};

export default ReservesAgency;
