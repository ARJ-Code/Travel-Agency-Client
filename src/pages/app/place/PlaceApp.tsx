import { touristPlace } from "../../../api/services";
import { TouristPlace } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import PlaceForm from "./PlaceForm";
import ShowPlace from "../../show/services/ShowPlace";
import { useTranslation } from "react-i18next";
import { countryName } from "../../../common/countries";

const PlaceApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("place.title")}
      entity={t("place.entity")}
      controller={touristPlace()}
      exportResource="TouristPlace"
      query={(search) => ({
        select: ["id", "description", "name", "address"],
        expand: {
          image: { select: ["id", "url", "name"] },
          city: { select: ["id", "name", "countryCode"] },
        },
        filter: { Name: { contains: search } },
      })}
      columns={[
        { title: t("shared.name"), key: "name", render: (v: TouristPlace) => v.name },
        {
          title: t("shared.description"),
          key: "description",
          render: (v: TouristPlace) => v.description,
        },
        {
          title: t("shared.address"),
          key: "address",
          render: (v: TouristPlace) =>
            `${v.address}, ${v.city.name}, ${countryName(v.city.countryCode)}`,
        },
      ]}
      Form={PlaceForm}
      toFormValues={(v) => ({
        name: v.name,
        description: v.description,
        address: v.address,
        cityId: v.city.id,
        image: v.image,
      })}
      renderShow={(v, open, onClose) => (
        <ShowPlace open={open} onOk={onClose} place={v} />
      )}
    />
  );
};

export default PlaceApp;
