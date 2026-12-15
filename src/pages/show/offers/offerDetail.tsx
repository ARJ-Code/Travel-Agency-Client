import { FC } from "react";
import { Tag } from "antd";
import { CheckCircleOutlined, FileTextOutlined } from "@ant-design/icons";
import { Offer } from "../../../types/offers";
import { Facility } from "../../../types/services";
import { DetailFacts, DetailSection } from "../../../common/Showcase";
import { formatMoney } from "../../../common/format";
import { offerDateLabels } from "../../../common/offers/functions";

// what every offer detail shows: description, price, dates and facilities
export const OfferDetailCommon: FC<{
  offer: Offer;
  facilities?: Facility[];
}> = ({ offer, facilities = [] }) => {
  const dates = offerDateLabels(offer, "DD MMM YYYY, HH:mm");

  return (
    <>
      <DetailFacts
        facts={[
          { label: "Price", value: formatMoney(offer.price, offer.currency) },
          { label: "Places", value: offer.availability },
          { label: "From", value: dates.start },
          { label: "To", value: dates.end },
        ]}
      />
      <DetailSection title="About" icon={<FileTextOutlined />}>
        {offer.description}
      </DetailSection>
      {facilities.length > 0 && (
        <DetailSection title="Included" icon={<CheckCircleOutlined />}>
          <div className="detail-tags">
            {facilities.map((f) => (
              <Tag key={f.id}>{f.name}</Tag>
            ))}
          </div>
        </DetailSection>
      )}
    </>
  );
};
