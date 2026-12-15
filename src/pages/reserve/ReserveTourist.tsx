import { Typography } from "antd";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { reserveOnline } from "../../api/reserves";
import { ReserveOnline } from "../../types/reserves";
import { packageDates } from "../../common/packages/functions";
import { offerDateLabels } from "../../common/offers/functions";
import ReservesTable from "./ReservesTable";

const format = "DD MMM YYYY, HH:mm";

// the dates of the trip: the ones of the package, or the one chosen for a
// package without dates
const tripDates = (v: ReserveOnline) =>
  v.travelDate
    ? { start: dayjs(v.travelDate).format(format), end: "" }
    : offerDateLabels(packageDates(v.package), format);

// the reserves of the logged tourist (the API gives only theirs)
const ReservesTourist = () => {
  const { t } = useTranslation("reserve");

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("tourist.title")}</Typography.Title>
      </div>
      <div className="m-10">
        <ReservesTable<ReserveOnline>
          title={t("tourist.title")}
          get={reserveOnline().get}
          expand={{
            payment: { select: ["price", "currency"] },
            userIdentities: {
              select: ["id", "identityDocument", "name", "nationality"],
            },
            package: {
              select: ["name", "isSingleOffer"],
              expand: ["excursionOffers", "flightOffers", "hotelOffers"],
            },
          }}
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
    </div>
  );
};

export default ReservesTourist;
