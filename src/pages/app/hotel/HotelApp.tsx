import { hotel } from "../../../api/services";
import { Hotel } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import HotelForm from "./HotelForm";
import ShowHotel from "../../show/services/ShowHotel";
import { HotelCategoryComp } from "../../../common/service/HotelCategory";
import { anyOfferPackage, buildFilter } from "../../../common/service/filter";
import { useTranslation } from "react-i18next";

const HotelApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("hotel.title")}
      entity={t("hotel.entity")}
      controller={hotel()}
      exportResource="Hotel"
      filters={[anyOfferPackage]}
      query={(search, filters) => ({
        select: ["id", "category", "name", "touristPlaceId"],
        expand: {
          touristPlace: {
            select: ["id", "name", "address"],
            expand: {
              image: { select: ["id", "name", "url"] },
              city: { select: ["id", "name", "countryCode"] },
            },
          },
          image: { select: ["id", "url", "name"] },
        },
        filter: { and: [{ Name: { contains: search } }, buildFilter(filters)] },
      })}
      columns={[
        { title: t("shared.name"), key: "name", render: (v: Hotel) => v.name },
        {
          title: t("hotel.category"),
          key: "category",
          render: (v: Hotel) => <HotelCategoryComp x={v.category} />,
        },
        {
          title: t("hotel.place"),
          key: "place",
          render: (v: Hotel) => v.touristPlace.name,
        },
      ]}
      Form={HotelForm}
      toFormValues={(v) => ({
        name: v.name,
        category: v.category,
        touristPlaceId: v.touristPlaceId,
        image: v.image,
      })}
      renderShow={(v, open, onClose) => (
        <ShowHotel open={open} onOk={onClose} hotel={v} />
      )}
    />
  );
};

export default HotelApp;
