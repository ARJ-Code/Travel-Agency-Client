import RepublishAction from "../../RepublishAction";
import { useContext } from "react";
import { Row, Tag } from "antd";
import { useTranslation } from "react-i18next";
import { hotelOffer } from "../../../../api/offers";
import HotelOfferForm from "./HotelOfferForm";
import ShowHotelOffer from "../../../show/offers/ShowHotelOffer";
import { UserAgencyContext } from "../../../../types/auth";
import { UserContext } from "../../../../context/UserContext";
import { HotelOfferType } from "../../../../types/offers";
import { HotelCategoryComp } from "../../../../common/service/HotelCategory";
import CrudPage from "../../../../common/CrudPage";
import { useAgencyApproval } from "../../../../common/agency/approval";
import { dateFormat } from "../offerRules";
import { formatMoney } from "../../../../common/format";
import { offerDateLabels } from "../../../../common/offers/functions";
import { offerDatesForm } from "../offerRules";

const HotelOfferAgency = () => {
  const { t } = useTranslation("agency");
  const { blockedReason } = useAgencyApproval();
  const { user } = useContext(UserContext);
  const agencyId = (user as UserAgencyContext).agencyId;

  return (
    <CrudPage
      lockedReason={blockedReason}
      exportResource="HotelOffer"
      title={t("hotelOffer.title")}
      entity={t("hotelOffer.entity")}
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
        { title: t("offerColumns.name"), key: "name", render: (v: HotelOfferType) => v.name },
        {
          title: t("offerColumns.hotel"),
          key: "hotel",
          render: (v: HotelOfferType) => v.hotel.name,
        },
        {
          title: t("offerColumns.category"),
          key: "category",
          render: (v: HotelOfferType) => (
            <HotelCategoryComp x={v.hotel.category} />
          ),
        },
        {
          title: t("offerColumns.cant"),
          key: "availability",
          render: (v: HotelOfferType) => v.availability,
        },
        {
          title: t("offerColumns.description"),
          key: "description",
          render: (v: HotelOfferType) => v.description,
        },
        {
          title: t("offerColumns.initialDate"),
          key: "startDate",
          render: (v: HotelOfferType) => offerDateLabels(v, dateFormat).start,
        },
        {
          title: t("offerColumns.finalDate"),
          key: "endDate",
          render: (v: HotelOfferType) => offerDateLabels(v, dateFormat).end,
        },
        {
          title: t("offerColumns.price"),
          key: "price",
          render: (v: HotelOfferType) => formatMoney(v.price, v.currency),
        },
        {
          title: t("offerColumns.facilities"),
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
      rowAction={(product, reload) => (
        <RepublishAction product={product} disabled={!!blockedReason} save={hotelOffer().republish} onSuccess={reload} />
      )}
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
