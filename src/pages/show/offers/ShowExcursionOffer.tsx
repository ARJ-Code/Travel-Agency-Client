import { FC } from "react";
import { CompassOutlined } from "@ant-design/icons";
import { ExcursionOfferType } from "../../../types/offers";
import { ShowMiniExcursion } from "../services/ShowExcursion";
import { DetailModal, DetailSection } from "../../../common/Showcase";
import { OfferDetailCommon } from "./offerDetail";

export interface ShowExcursionOfferProps {
  open: boolean;
  onOk: () => void;
  excursionOffer: ExcursionOfferType;
}

const ShowExcursionOffer: FC<ShowExcursionOfferProps> = ({
  open,
  onOk,
  excursionOffer,
}) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Excursion offer"
    title={excursionOffer.name}
    image={excursionOffer.image.url}
  >
    <OfferDetailCommon
      offer={excursionOffer}
      facilities={excursionOffer.facilities}
    />
    <DetailSection title="Excursion" icon={<CompassOutlined />}>
      <ShowMiniExcursion excursion={excursionOffer.excursion} />
    </DetailSection>
  </DetailModal>
);

export default ShowExcursionOffer;
