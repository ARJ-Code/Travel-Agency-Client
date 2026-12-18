import { FC } from "react";
import { useTranslation } from "react-i18next";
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

export const ShowMiniPlace: FC<ShowMiniPlaceProps> = ({ place, ribbon }) => {
  const { t } = useTranslation("catalog");

  return (
    <MiniEntity
      kind={ribbon ?? t("placeSheet.kind")}
      title={place.name}
      subtitle={place.description}
      image={place.image.url}
    />
  );
};


const ShowPlace: FC<ShowPlaceProps> = ({ open, onOk, place }) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("placeSheet.kind")}
      title={place.name}
      image={place.image.url}
    >
      <DetailSection title={t("placeSheet.about")} icon={<FileTextOutlined />}>
        {place.description}
      </DetailSection>
      {place.city && (
        <DetailSection title={t("placeSheet.address")} icon={<EnvironmentOutlined />}>
          {placeAddress(place)}
        </DetailSection>
      )}
    </DetailModal>
  );
};

export default ShowPlace;
