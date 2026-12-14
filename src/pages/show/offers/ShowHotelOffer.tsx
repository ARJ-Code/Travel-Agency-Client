import { FC } from "react";
import { HomeOutlined } from "@ant-design/icons";
import { HotelOfferType } from "../../../types/offers";
import { ShowMiniHotel } from "../services/ShowHotel";
import { DetailModal, DetailSection, MiniEntity } from "../../../common/Showcase";
import { OfferDetailCommon } from "./offerDetail";

export interface ShowHotelOfferProps {
  open: boolean;
  onOk: () => void;
  hoteloffer: HotelOfferType;
}

export interface ShowminiHotelOfferProps {
  hoteloffer: HotelOfferType;
}

export const ShowMiniHotelOffer: FC<ShowminiHotelOfferProps> = ({
  hoteloffer,
}) => (
  <MiniEntity
    kind="Hotel offer"
    title={hoteloffer.name}
    subtitle={hoteloffer.description}
    image={hoteloffer.image.url}
  />
);

const ShowHotelOffer: FC<ShowHotelOfferProps> = ({
  open,
  onOk,
  hoteloffer,
}) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Hotel offer"
    title={hoteloffer.name}
    image={hoteloffer.image.url}
  >
    <OfferDetailCommon
      offer={hoteloffer}
      facilities={hoteloffer.facilities}
    />
    <DetailSection title="Hotel" icon={<HomeOutlined />}>
      <ShowMiniHotel hotel={hoteloffer.hotel} />
    </DetailSection>
  </DetailModal>
);

export default ShowHotelOffer;
