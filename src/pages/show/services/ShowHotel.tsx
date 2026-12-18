import { FC } from "react";
import { useTranslation } from "react-i18next";
import { EnvironmentOutlined } from "@ant-design/icons";
import { Hotel } from "../../../types/services";
import { ShowMiniPlace } from "./ShowPlace";
import { HotelCategoryComp } from "../../../common/service/HotelCategory";
import { DetailModal, DetailSection, MiniEntity } from "../../../common/Showcase";

export interface ShowHotelProps {
  open: boolean;
  onOk: () => void;
  hotel: Hotel;
}

export interface ShowminiHotelProps {
  hotel: Hotel;
}

export const ShowMiniHotel: FC<ShowminiHotelProps> = ({ hotel }) => {
  const { t } = useTranslation("catalog");

  return (
    <MiniEntity
      kind={t("hotelSheet.kind")}
      title={hotel.name}
      subtitle={<HotelCategoryComp x={hotel.category} />}
      image={hotel.image.url}
    />
  );
};

const ShowHotel: FC<ShowHotelProps> = ({ open, onOk, hotel }) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("hotelSheet.kind")}
      title={hotel.name}
      image={hotel.image.url}
      subtitle={<HotelCategoryComp x={hotel.category} />}
    >
      {hotel.touristPlace && (
        <DetailSection title={t("hotelSheet.whereItIs")} icon={<EnvironmentOutlined />}>
          <ShowMiniPlace place={hotel.touristPlace} />
        </DetailSection>
      )}
    </DetailModal>
  );
};

export default ShowHotel;
