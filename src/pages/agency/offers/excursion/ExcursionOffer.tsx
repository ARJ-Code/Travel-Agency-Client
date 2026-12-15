import { useContext } from "react";
import { Row, Tag } from "antd";
import ExcursionOfferForm from "./ExcursionOfferForm";
import { ExcursionOfferType } from "../../../../types/offers";
import ShowExcursionOffer from "../../../show/offers/ShowExcursionOffer";
import { excursionOffer } from "../../../../api/offers";
import { UserContext } from "../../../../context/UserContext";
import { UserAgencyContext } from "../../../../types/auth";
import CrudPage from "../../../../common/CrudPage";
import { dateFormat } from "../offerRules";
import { formatMoney } from "../../../../common/format";
import { offerDateLabels } from "../../../../common/offers/functions";
import { offerDatesForm } from "../offerRules";

const ExcursionOffer = () => {
  const { user } = useContext(UserContext);
  const agencyId = (user as UserAgencyContext).agencyId;

  return (
    <CrudPage
      title="Excursion Offers"
      entity="Excursion offer"
      controller={excursionOffer()}
      query={(search) => ({
        select: [
          "id",
          "excursionId",
          "name",
          "availability",
          "description",
          "price",
          "currency",
          "startDate",
          "endDate",
          "saleUntil",
        ],
        expand: {
          facilities: { select: ["id", "name"] },
          image: { select: ["id", "name", "url"] },
          excursion: {
            select: ["name"],
            expand: {
              image: { select: ["id", "name", "url"] },
              places: { select: ["id", "name"] },
              activities: { select: ["id", "name"] },
              hotels: { select: ["id", "name"] },
            },
          },
        },
        filter: {
          and: [
            { excursion: { name: { contains: search } } },
            { agencyId: { eq: { type: "guid", value: agencyId } } },
          ],
        },
      })}
      columns={[
        {
          title: "Name",
          key: "name",
          render: (v: ExcursionOfferType) => v.name,
        },
        {
          title: "Excursion",
          key: "excursion",
          render: (v: ExcursionOfferType) => v.excursion.name,
        },
        {
          title: "Type",
          key: "type",
          render: (v: ExcursionOfferType) =>
            v.excursion.hotels.length !== 0 ? (
              <Tag color="cyan">Over Night Excursion</Tag>
            ) : (
              <Tag color="green">Excursion</Tag>
            ),
        },
        {
          title: "Cant",
          key: "availability",
          render: (v: ExcursionOfferType) => v.availability,
        },
        {
          title: "Description",
          key: "description",
          render: (v: ExcursionOfferType) => v.description,
        },
        {
          title: "Price",
          key: "price",
          render: (v: ExcursionOfferType) => formatMoney(v.price, v.currency),
        },
        {
          title: "Initial Date",
          key: "startDate",
          render: (v: ExcursionOfferType) => offerDateLabels(v, dateFormat).start,
        },
        {
          title: "Final Date",
          key: "endDate",
          render: (v: ExcursionOfferType) => offerDateLabels(v, dateFormat).end,
        },
        {
          title: "Facilities",
          key: "facilities",
          render: (v: ExcursionOfferType) => (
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
      Form={ExcursionOfferForm}
      toFormValues={(v) => ({
        name: v.name,
        excursionId: v.excursionId,
        availability: v.availability,
        description: v.description,
        price: v.price,
        ...offerDatesForm(v),
        facilities: v.facilities.map((f) => f.id),
        image: v.image,
      })}
      renderShow={(v, open, onClose) => (
        <ShowExcursionOffer open={open} onOk={onClose} excursionOffer={v} />
      )}
    />
  );
};

export default ExcursionOffer;
