import { FC } from "react";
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

export const ShowMiniHotel: FC<ShowminiHotelProps> = ({ hotel }) => (
  <MiniEntity
    kind="Hotel"
    title={hotel.name}
    subtitle={<HotelCategoryComp x={hotel.category} />}
    image={hotel.image.url}
  />
);

const ShowHotel: FC<ShowHotelProps> = ({ open, onOk, hotel }) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Hotel"
    title={hotel.name}
    image={hotel.image.url}
    subtitle={<HotelCategoryComp x={hotel.category} />}
  >
    {hotel.touristPlace && (
      <DetailSection title="Where it is" icon={<EnvironmentOutlined />}>
        <ShowMiniPlace place={hotel.touristPlace} />
      </DetailSection>
    )}
  </DetailModal>
);

export default ShowHotel;
