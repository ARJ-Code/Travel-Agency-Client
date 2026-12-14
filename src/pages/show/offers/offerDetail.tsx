import { FC } from "react";
import { Tag } from "antd";
import { CheckCircleOutlined, FileTextOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { Offer } from "../../../types/offers";
import { Facility } from "../../../types/services";
import { DetailFacts, DetailSection } from "../../../common/Showcase";
import { formatMoney } from "../../../common/format";

// what every offer detail shows: description, price, dates and facilities
export const OfferDetailCommon: FC<{
  offer: Offer;
  facilities?: Facility[];
}> = ({ offer, facilities = [] }) => (
  <>
    <DetailFacts
      facts={[
        { label: "Price", value: formatMoney(offer.price, offer.currency) },
        { label: "Places", value: offer.availability },
        {
          label: "From",
          value: dayjs(offer.startDate).format("DD MMM YYYY, HH:mm"),
        },
        {
          label: "To",
          value: dayjs(offer.endDate).format("DD MMM YYYY, HH:mm"),
        },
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
