import { FC } from "react";
import { EnvironmentOutlined, FileTextOutlined } from "@ant-design/icons";
import { TouristPlace } from "../../../types/services";
import { DetailModal, DetailSection, MiniEntity } from "../../../common/Showcase";
import { placeAddress } from "../../../common/format";

export interface ShowPlaceProps {
  open: boolean;
  onOk: () => void;
  place: TouristPlace;
}

export interface ShowMiniPlaceProps {
  place: TouristPlace;
  ribbon?: string;
}

export const ShowMiniPlace: FC<ShowMiniPlaceProps> = ({ place, ribbon }) => (
  <MiniEntity
    kind={ribbon ?? "Place"}
    title={place.name}
    subtitle={place.description}
    image={place.image.url}
  />
);


const ShowPlace: FC<ShowPlaceProps> = ({ open, onOk, place }) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Place"
    title={place.name}
    image={place.image.url}
  >
    <DetailSection title="About" icon={<FileTextOutlined />}>
      {place.description}
    </DetailSection>
    {place.city && (
      <DetailSection title="Address" icon={<EnvironmentOutlined />}>
        {placeAddress(place)}
      </DetailSection>
    )}
  </DetailModal>
);

export default ShowPlace;
