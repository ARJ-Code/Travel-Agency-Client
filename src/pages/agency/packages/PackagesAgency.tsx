import RepublishAction from "../RepublishAction";
import { useContext } from "react";
import { Row, Tag } from "antd";
import { useTranslation } from "react-i18next";
import { packageOffer } from "../../../api/offers";
import { UserContext } from "../../../context/UserContext";
import { UserAgencyContext } from "../../../types/auth";
import { Package } from "../../../types/packages";
import { PackageForm } from "./PackagesForm";
import ShowPackage from "../../show/offers/ShowPackage";
import { packageDates } from "../../../common/packages/functions";
import { offerDateLabels } from "../../../common/offers/functions";
import { formatMoney } from "../../../common/format";
import CrudPage from "../../../common/CrudPage";
import { useAgencyApproval } from "../../../common/agency/approval";

const offerSelect = [
  "id",
  "name",
  "description",
  "price",
  "currency",
  "type",
  "startDate",
  "endDate",
  "saleUntil",
];

const PackagesAgency = () => {
  const { t } = useTranslation("agency");
  const { blockedReason } = useAgencyApproval();
  const { user } = useContext(UserContext);
  const agencyId = (user as UserAgencyContext).agencyId;
  // every offer of the package is of the agency of the user
  const ofAgency = {
    all: { agencyId: { eq: { type: "guid", value: agencyId } } },
  };

  return (
    <CrudPage
      lockedReason={blockedReason}
      exportResource="Package"
      title={t("packages.title")}
      entity={t("packages.entity")}
      controller={packageOffer()}
      query={(search) => ({
        expand: {
          flightOffers: {
            select: offerSelect,
            expand: { image: { select: ["id", "name", "url"] } },
          },
          hotelOffers: {
            select: offerSelect,
            expand: { image: { select: ["id", "name", "url"] } },
          },
          excursionOffers: {
            select: offerSelect,
            expand: { image: { select: ["id", "name", "url"] } },
          },
        },
        filter: {
          and: [
            { Name: { contains: search } },
            { isSingleOffer: { eq: false } },
            { flightOffers: ofAgency },
            { excursionOffers: ofAgency },
            { hotelOffers: ofAgency },
          ],
        },
      })}
      columns={[
        { title: t("packages.name"), key: "name", render: (v: Package) => v.name },
        {
          title: t("packages.discount"),
          key: "discount",
          render: (v: Package) => `${v.discount}%`,
        },
        {
          key: "start",
          title: t("packages.initialDate"),
          render: (v: Package) =>
            offerDateLabels(packageDates(v), "YYYY-MM-DD HH:mm").start,
        },
        {
          key: "end",
          title: t("packages.finalDate"),
          render: (v: Package) =>
            offerDateLabels(packageDates(v), "YYYY-MM-DD HH:mm").end,
        },
        {
          title: t("packages.hotelOffers"),
          key: "hotelOffers",
          render: (v: Package) => (
            <Row>
              {v.hotelOffers.map((f) => (
                <Tag key={f.id} color="blue">
                  {f.name}
                </Tag>
              ))}
            </Row>
          ),
        },
        {
          title: t("packages.flightOffers"),
          key: "flightOffers",
          render: (v: Package) => (
            <Row>
              {v.flightOffers.map((f) => (
                <Tag key={f.id} color="green">
                  {f.name}
                </Tag>
              ))}
            </Row>
          ),
        },
        {
          title: t("packages.excursionOffers"),
          key: "excursionOffers",
          render: (v: Package) => (
            <Row>
              {v.excursionOffers.map((f) => (
                <Tag key={f.id} color="yellow">
                  {f.name}
                </Tag>
              ))}
            </Row>
          ),
        },
        {
          title: t("packages.price"),
          key: "price",
          render: (v: Package) => formatMoney(v.price, v.currency),
        },
      ]}
      rowAction={(product, reload) => (
        <RepublishAction product={product} disabled={!!blockedReason} save={packageOffer().republish} onSuccess={reload} />
      )}
      Form={PackageForm}
      toFormValues={(v) => ({
        name: v.name,
        description: v.description,
        discount: v.discount,
        hotelOffers: v.hotelOffers.map((x) => x.id),
        flightOffers: v.flightOffers.map((x) => x.id),
        excursionOffers: v.excursionOffers.map((x) => x.id),
      })}
      renderShow={(v, open, onClose) => (
        <ShowPackage open={open} onOk={onClose} packageOffer={v} />
      )}
    />
  );
};

export default PackagesAgency;
