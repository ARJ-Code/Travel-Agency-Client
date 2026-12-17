import RepublishAction from "../../RepublishAction";
import { useContext } from "react";
import { Row, Tag } from "antd";
import { useTranslation } from "react-i18next";
import ExcursionOfferForm from "./ExcursionOfferForm";
import { ExcursionOfferType } from "../../../../types/offers";
import ShowExcursionOffer from "../../../show/offers/ShowExcursionOffer";
import { excursionOffer } from "../../../../api/offers";
import { UserContext } from "../../../../context/UserContext";
import { UserAgencyContext } from "../../../../types/auth";
import CrudPage from "../../../../common/CrudPage";
import { useAgencyApproval } from "../../../../common/agency/approval";
import { dateFormat } from "../offerRules";
import { formatMoney } from "../../../../common/format";
import { offerDateLabels } from "../../../../common/offers/functions";
import { offerDatesForm } from "../offerRules";

const ExcursionOffer = () => {
  const { t } = useTranslation("agency");
  const { blockedReason } = useAgencyApproval();
  const { user } = useContext(UserContext);
  const agencyId = (user as UserAgencyContext).agencyId;

  return (
    <CrudPage
      lockedReason={blockedReason}
      exportResource="ExcursionOffer"
      title={t("excursionOffer.title")}
      entity={t("excursionOffer.entity")}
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
          title: t("offerColumns.name"),
          key: "name",
          render: (v: ExcursionOfferType) => v.name,
        },
        {
          title: t("offerColumns.excursion"),
          key: "excursion",
          render: (v: ExcursionOfferType) => v.excursion.name,
        },
        {
          title: t("offerColumns.type"),
          key: "type",
          render: (v: ExcursionOfferType) =>
            v.excursion.hotels.length !== 0 ? (
              <Tag color="cyan">{t("excursionOffer.overNight")}</Tag>
            ) : (
              <Tag color="green">{t("excursionOffer.excursion")}</Tag>
            ),
        },
        {
          title: t("offerColumns.cant"),
          key: "availability",
          render: (v: ExcursionOfferType) => v.availability,
        },
        {
          title: t("offerColumns.description"),
          key: "description",
          render: (v: ExcursionOfferType) => v.description,
        },
        {
          title: t("offerColumns.price"),
          key: "price",
          render: (v: ExcursionOfferType) => formatMoney(v.price, v.currency),
        },
        {
          title: t("offerColumns.initialDate"),
          key: "startDate",
          render: (v: ExcursionOfferType) => offerDateLabels(v, dateFormat).start,
        },
        {
          title: t("offerColumns.finalDate"),
          key: "endDate",
          render: (v: ExcursionOfferType) => offerDateLabels(v, dateFormat).end,
        },
        {
          title: t("offerColumns.facilities"),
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
      rowAction={(product, reload) => (
        <RepublishAction product={product} disabled={!!blockedReason} save={excursionOffer().republish} onSuccess={reload} />
      )}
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
