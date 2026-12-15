import { FC } from "react";
import { useTranslation } from "react-i18next";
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

export const ShowMiniCity: FC<ShowMiniCityProps> = ({ city, ribbon }) => {
  const { t } = useTranslation("catalog");

  return (
    <MiniEntity
      kind={ribbon ?? t("citySheet.kind")}
      title={city.name}
      subtitle={city.country}
      image={city.image.url}
    />
  );
};

const ShowCity: FC<ShowCityProps> = ({ open, onOk, city }) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("citySheet.kind")}
      title={city.name}
      image={city.image.url}
    >
      <DetailSection title={t("citySheet.country")} icon={<GlobalOutlined />}>
        {city.country}
      </DetailSection>
    </DetailModal>
  );
};

export default ShowCity;
