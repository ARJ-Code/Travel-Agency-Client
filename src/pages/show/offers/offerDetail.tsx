import { FC } from "react";
import { useTranslation } from "react-i18next";
import { Tag } from "antd";
import { CheckCircleOutlined, FileTextOutlined, ShopOutlined } from "@ant-design/icons";
import { Link } from "react-router";
import { Offer } from "../../../types/offers";
import { Facility } from "../../../types/services";
import { DetailFacts, DetailSection } from "../../../common/Showcase";
import { formatMoney } from "../../../common/format";
import { offerDateLabels } from "../../../common/offers/functions";

// what every offer detail shows: description, price, dates, facilities and a
// link to the public page of its agency
export const OfferDetailCommon: FC<{
  offer: Offer;
  facilities?: Facility[];
}> = ({ offer, facilities = [] }) => {
  const { t } = useTranslation("catalog");
  const dates = offerDateLabels(offer, "DD MMM YYYY, HH:mm");

  return (
    <>
      <DetailFacts
        facts={[
          { label: t("offerSheet.price"), value: formatMoney(offer.price, offer.currency) },
          { label: t("offerSheet.places"), value: offer.availability },
          { label: t("offerSheet.from"), value: dates.start },
          { label: t("offerSheet.to"), value: dates.end },
        ]}
      />
      <DetailSection title={t("offerSheet.about")} icon={<FileTextOutlined />}>
        {offer.description}
      </DetailSection>
      {facilities.length > 0 && (
        <DetailSection title={t("offerSheet.included")} icon={<CheckCircleOutlined />}>
          <div className="detail-tags">
            {facilities.map((f) => (
              <Tag key={f.id}>{f.name}</Tag>
            ))}
          </div>
        </DetailSection>
      )}
      {offer.agencyId && (
        <DetailSection title={t("offerSheet.agency")} icon={<ShopOutlined />}>
          <Link to={`/agencies/${offer.agencyId}`}>{t("offerSheet.seeAgency")}</Link>
        </DetailSection>
      )}
    </>
  );
};
