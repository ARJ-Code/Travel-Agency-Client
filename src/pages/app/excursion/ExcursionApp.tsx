import { Tag } from "antd";
import { excursion } from "../../../api/services";
import { Excursion } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import ExcursionForm from "./ExcursionForm";
import ShowExcursion from "../../show/services/ShowExcursion";
import { anyOfferPackage, buildFilter } from "../../../common/service/filter";
import { useTranslation } from "react-i18next";

const ExcursionApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("excursion.title")}
      entity={t("excursion.entity")}
      controller={excursion()}
      exportResource="Excursion"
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
        { title: t("shared.name"), key: "name", render: (v: Excursion) => v.name },
        {
          title: t("excursion.places"),
          key: "places",
          render: (v: Excursion) =>
            v.places.map((x, ids) => (
              <Tag key={ids} color="blue">
                {x.name}
              </Tag>
            )),
        },
        {
          title: t("excursion.activities"),
          key: "activities",
          render: (v: Excursion) =>
            v.activities.map((x, ids) => (
              <Tag key={ids} color="green">
                {x.name}
              </Tag>
            )),
        },
        {
          title: t("excursion.hotels"),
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
};

export default ExcursionApp;
