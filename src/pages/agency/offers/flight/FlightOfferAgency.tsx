import RepublishAction from "../../RepublishAction";
import { useContext } from "react";
import { Row, Tag } from "antd";
import { useTranslation } from "react-i18next";
import FlightOfferForm from "./FlightOfferForm";
import { flightLabel } from "../../../../common/format";
import { FlightOfferType } from "../../../../types/offers";
import ShowFlightOffer from "../../../show/offers/ShowFlightOffer";
import { flightOffer } from "../../../../api/offers";
import { UserContext } from "../../../../context/UserContext";
import { UserAgencyContext } from "../../../../types/auth";
import CrudPage from "../../../../common/CrudPage";
import { useAgencyApproval } from "../../../../common/agency/approval";
import { dateFormat } from "../offerRules";
import { formatMoney } from "../../../../common/format";
import { offerDateLabels } from "../../../../common/offers/functions";
import { offerDatesForm } from "../offerRules";

const FlightOfferAgency = () => {
  const { t } = useTranslation("agency");
  const { blockedReason } = useAgencyApproval();
  const { user } = useContext(UserContext);
  const agencyId = (user as UserAgencyContext).agencyId;

  return (
    <CrudPage
      lockedReason={blockedReason}
      exportResource="FlightOffer"
      title={t("flightOffer.title")}
      entity={t("flightOffer.entity")}
      controller={flightOffer()}
      query={(search) => ({
        select: [
          "id",
          "name",
          "availability",
          "description",
          "price",
          "currency",
          "startDate",
          "endDate",
          "saleUntil",
          "flightId",
          "agencyId",
        ],
        expand: {
          image: { select: ["id", "name", "url"] },
          flight: {
            select: ["company"],
            expand: {
              origin: { select: ["id", "name", "countryCode"] },
              destination: { select: ["id", "name", "countryCode"] },
            },
          },
          facilities: { select: ["id", "name"] },
        },
        filter: {
          and: [
            { flight: { company: { contains: search } } },
            { agencyId: { eq: { type: "guid", value: agencyId } } },
          ],
        },
      })}
      columns={[
        { title: t("offerColumns.name"), key: "name", render: (v: FlightOfferType) => v.name },
        {
          title: t("offerColumns.flight"),
          key: "flight",
          render: (v: FlightOfferType) => flightLabel(v.flight),
        },
        {
          title: t("offerColumns.cant"),
          key: "availability",
          render: (v: FlightOfferType) => v.availability,
        },
        {
          title: t("offerColumns.description"),
          key: "description",
          render: (v: FlightOfferType) => v.description,
        },
        {
          title: t("offerColumns.price"),
          key: "price",
          render: (v: FlightOfferType) => formatMoney(v.price, v.currency),
        },
        {
          title: t("offerColumns.initialDate"),
          key: "startDate",
          render: (v: FlightOfferType) => offerDateLabels(v, dateFormat).start,
        },
        {
          title: t("offerColumns.finalDate"),
          key: "endDate",
          render: (v: FlightOfferType) => offerDateLabels(v, dateFormat).end,
        },
        {
          title: t("offerColumns.facilities"),
          key: "facilities",
          render: (v: FlightOfferType) => (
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
        <RepublishAction product={product} disabled={!!blockedReason} save={flightOffer().republish} onSuccess={reload} />
      )}
      Form={FlightOfferForm}
      toFormValues={(v) => ({
        name: v.name,
        flightId: v.flightId,
        availability: v.availability,
        description: v.description,
        price: v.price,
        ...offerDatesForm(v),
        facilities: v.facilities.map((f) => f.id),
        image: v.image,
      })}
      renderShow={(v, open, onClose) => (
        <ShowFlightOffer open={open} onOk={onClose} flightOffer={v} />
      )}
    />
  );
};

export default FlightOfferAgency;
