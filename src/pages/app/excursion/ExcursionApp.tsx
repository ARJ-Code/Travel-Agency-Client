import { Tag } from "antd";
import { excursion } from "../../../api/services";
import { Excursion } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import ExcursionForm from "./ExcursionForm";
import ShowExcursion from "../../show/services/ShowExcursion";
import { anyOfferPackage, buildFilter } from "../../../common/service/filter";

const ExcursionApp = () => (
  <CrudPage
    title="Excursions"
    entity="Excursion"
    controller={excursion()}
    filters={[anyOfferPackage]}
    query={(search, filters) => ({
      select: ["name", "id"],
      expand: {
        activities: {
          select: ["id", "name", "description"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
        places: {
          select: ["id", "name", "description"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
        hotels: {
          select: ["id", "name", "category"],
          expand: { image: { select: ["id", "name", "url"] } },
        },
        image: { select: ["id", "name", "url"] },
      },
      filter: { and: [{ name: { contains: search } }, buildFilter(filters)] },
    })}
    columns={[
      { title: "Name", key: "name", render: (v: Excursion) => v.name },
      {
        title: "Places",
        key: "places",
        render: (v: Excursion) =>
          v.places.map((x, ids) => (
            <Tag key={ids} color="blue">
              {x.name}
            </Tag>
          )),
      },
      {
        title: "Activities",
        key: "activities",
        render: (v: Excursion) =>
          v.activities.map((x, ids) => (
            <Tag key={ids} color="green">
              {x.name}
            </Tag>
          )),
      },
      {
        title: "Hotels",
        key: "hotels",
        render: (v: Excursion) =>
          v.hotels.map((x, ids) => (
            <Tag key={ids} color="red">
              {x.name}
            </Tag>
          )),
      },
    ]}
    Form={ExcursionForm}
    toFormValues={(v) => ({
      name: v.name,
      places: v.places.map((x) => x.id),
      activities: v.activities.map((x) => x.id),
      hotels: v.hotels.map((x) => x.id),
      image: v.image,
    })}
    renderShow={(v, open, onClose) => (
      <ShowExcursion open={open} onOk={onClose} excursion={v} />
    )}
  />
);

export default ExcursionApp;
