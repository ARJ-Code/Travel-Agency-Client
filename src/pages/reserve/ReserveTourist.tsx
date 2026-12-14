import { Typography } from "antd";
import dayjs from "dayjs";
import { reserveOnline } from "../../api/reserves";
import { ReserveOnline } from "../../types/reserves";
import { endDate, startDate } from "../../common/packages/functions";
import ReservesTable from "./ReservesTable";

const when = (date: number) => dayjs(date).format("DD MMM YYYY, HH:mm");

// the reserves of the logged tourist (the API gives only theirs)
const ReservesTourist = () => (
  <div className="m-5">
    <div className="app-header">
      <Typography.Title>My reserves</Typography.Title>
    </div>
    <div className="m-10">
      <ReservesTable<ReserveOnline>
        title="My reserves"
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
            title: "From",
            key: "startDate",
            render: (v: ReserveOnline) => when(startDate(v.package)),
          },
          {
            title: "To",
            key: "endDate",
            render: (v: ReserveOnline) => when(endDate(v.package)),
          },
        ]}
      />
    </div>
  </div>
);

export default ReservesTourist;
