import { FC } from "react";
import { GlobalOutlined } from "@ant-design/icons";
import { City } from "../../../types/services";
import { DetailModal, DetailSection, MiniEntity } from "../../../common/Showcase";

export interface ShowCityProps {
  open: boolean;
  onOk: () => void;
  city: City;
}

export interface ShowMiniCityProps {
  city: City;
  ribbon?: string;
}

export const ShowMiniCity: FC<ShowMiniCityProps> = ({ city, ribbon }) => (
  <MiniEntity
    kind={ribbon ?? "City"}
    title={city.name}
    subtitle={city.country}
    image={city.image.url}
  />
);

const ShowCity: FC<ShowCityProps> = ({ open, onOk, city }) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="City"
    title={city.name}
    image={city.image.url}
  >
    <DetailSection title="Country" icon={<GlobalOutlined />}>
      {city.country}
    </DetailSection>
  </DetailModal>
);

export default ShowCity;
