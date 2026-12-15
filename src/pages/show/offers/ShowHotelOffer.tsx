import { FC } from "react";
import { useTranslation } from "react-i18next";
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
}) => {
  const { t } = useTranslation("catalog");

  return (
    <MiniEntity
      kind={t("hotelOfferSheet.kind")}
      title={hoteloffer.name}
      subtitle={hoteloffer.description}
      image={hoteloffer.image.url}
    />
  );
};

const ShowHotelOffer: FC<ShowHotelOfferProps> = ({
  open,
  onOk,
  hoteloffer,
}) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("hotelOfferSheet.kind")}
      title={hoteloffer.name}
      image={hoteloffer.image.url}
    >
      <OfferDetailCommon
        offer={hoteloffer}
        facilities={hoteloffer.facilities}
      />
      <DetailSection title={t("hotelOfferSheet.hotel")} icon={<HomeOutlined />}>
        <ShowMiniHotel hotel={hoteloffer.hotel} />
      </DetailSection>
    </DetailModal>
  );
};

export default ShowHotelOffer;
