import { useContext } from "react";
import { Row, Tag } from "antd";
import { hotelOffer } from "../../../../api/offers";
import HotelOfferForm from "./HotelOfferForm";
import ShowHotelOffer from "../../../show/offers/ShowHotelOffer";
import { UserAgencyContext } from "../../../../types/auth";
import { UserContext } from "../../../../context/UserContext";
import { HotelOfferType } from "../../../../types/offers";
import { HotelCategoryComp } from "../../../../common/service/HotelCategory";
import CrudPage from "../../../../common/CrudPage";
import { dateFormat } from "../offerRules";
import { formatMoney } from "../../../../common/format";
import { offerDateLabels } from "../../../../common/offers/functions";
import { offerDatesForm } from "../offerRules";

const HotelOfferAgency = () => {
  const { user } = useContext(UserContext);
  const agencyId = (user as UserAgencyContext).agencyId;

  return (
    <CrudPage
      title="Hotel Offers"
      entity="Hotel offer"
      controller={hotelOffer()}
      query={(search) => ({
        select: [
          "id",
          "name",
          "description",
          "price",
          "currency",
          "image",
          "startDate",
          "endDate",
          "saleUntil",
          "availability",
        ],
        expand: {
          image: { select: ["id", "name", "url"] },
          hotel: {
            select: ["id", "category", "name", "touristPlace"],
            expand: { image: { select: ["id", "name", "url"] } },
          },
          facilities: { select: ["id", "name"] },
        },
        filter: {
          and: [
            { name: { contains: search } },
            { agencyId: { eq: { type: "guid", value: agencyId } } },
          ],
        },
      })}
      columns={[
        { title: "Name", key: "name", render: (v: HotelOfferType) => v.name },
        {
          title: "Hotel",
          key: "hotel",
          render: (v: HotelOfferType) => v.hotel.name,
        },
        {
          title: "Category",
          key: "category",
          render: (v: HotelOfferType) => (
            <HotelCategoryComp x={v.hotel.category} />
          ),
        },
        {
          title: "Cant",
          key: "availability",
          render: (v: HotelOfferType) => v.availability,
        },
        {
          title: "Description",
          key: "description",
          render: (v: HotelOfferType) => v.description,
        },
        {
          title: "Initial Date",
          key: "startDate",
          render: (v: HotelOfferType) => offerDateLabels(v, dateFormat).start,
        },
        {
          title: "Final Date",
          key: "endDate",
          render: (v: HotelOfferType) => offerDateLabels(v, dateFormat).end,
        },
        {
          title: "Price",
          key: "price",
          render: (v: HotelOfferType) => formatMoney(v.price, v.currency),
        },
        {
          title: "Facilities",
          key: "facilities",
          render: (v: HotelOfferType) => (
            <Row>
              {v.facilities.map((f) => (
                <Tag key={f.id} color="blue">
                  {f.name}
                </Tag>
              ))}
            </Row>
          ),
        },
      ]}
      Form={HotelOfferForm}
      toFormValues={(v) => ({
        name: v.name,
        description: v.description,
        price: v.price,
        image: v.image,
        ...offerDatesForm(v),
        availability: v.availability,
        hotelId: v.hotel.id,
        facilities: v.facilities.map((f) => f.id),
      })}
      renderShow={(v, open, onClose) => (
        <ShowHotelOffer open={open} onOk={onClose} hoteloffer={v} />
      )}
    />
  );
};

export default HotelOfferAgency;
