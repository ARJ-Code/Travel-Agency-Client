import { flight } from "../../../api/services";
import { Flight } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import ShowFlight from "../../show/services/ShowFlight";
import { buildDuration } from "../../../common/format";
import FlightForm from "./FlightForm";
import { anyOfferPackage, buildFilter } from "../../../common/service/filter";
import { useTranslation } from "react-i18next";

const FlightApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("flight.title")}
      entity={t("flight.entity")}
      controller={flight()}
      exportResource="Flight"
      filters={[anyOfferPackage]}
      query={(search, filters) => ({
        select: ["id", "duration", "company", "originId", "destinationId"],
        expand: {
          origin: {
            select: ["name", "countryCode"],
            expand: { image: { select: ["id", "name", "url"] } },
          },
          destination: {
            select: ["name", "countryCode"],
            expand: { image: { select: ["id", "name", "url"] } },
          },
        },
        filter: {
          and: [{ Company: { contains: search } }, buildFilter(filters)],
        },
      })}
      columns={[
        { title: t("flight.company"), key: "company", render: (v: Flight) => v.company },
        { title: t("flight.origin"), key: "origin", render: (v: Flight) => v.origin.name },
        {
          title: t("flight.destination"),
          key: "destination",
          render: (v: Flight) => v.destination.name,
        },
        {
          title: t("flight.duration"),
          key: "duration",
          render: (v: Flight) => buildDuration(v),
        },
      ]}
      Form={FlightForm}
      toFormValues={(v) => ({
        company: v.company,
        duration: v.duration,
        originId: v.originId,
        destinationId: v.destinationId,
      })}
      renderShow={(v, open, onClose) => (
        <ShowFlight open={open} onOk={onClose} flight={v} />
      )}
    />
  );
};

export default FlightApp;
