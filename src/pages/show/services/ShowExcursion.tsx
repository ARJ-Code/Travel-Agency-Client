import { FC } from "react";
import { useTranslation } from "react-i18next";
import {
  EnvironmentOutlined,
  HomeOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Excursion } from "../../../types/services";
import { ShowMiniPlace } from "./ShowPlace";
import { ShowMiniTouristActivity } from "./ShowActivity";
import { ShowMiniHotel } from "./ShowHotel";
import {
  DetailModal,
  DetailSection,
  MiniEntity,
  MiniEntityList,
} from "../../../common/Showcase";

export interface ShowExcursionProps {
  open: boolean;
  onOk: () => void;
  excursion: Excursion;
}

export interface ShowMiniExcursionProps {
  excursion: Excursion;
}

// the excursions with hotels take a night away
const isOvernight = (excursion: Excursion) => !!excursion.hotels?.length;

export const ShowMiniExcursion: FC<ShowMiniExcursionProps> = ({
  excursion,
}) => {
  const { t } = useTranslation("catalog");

  return (
    <MiniEntity
      kind={
        isOvernight(excursion)
          ? t("excursionSheet.overnightKind")
          : t("excursionSheet.kind")
      }
      title={excursion.name}
      image={excursion.image.url}
    />
  );
};

const ShowExcursion: FC<ShowExcursionProps> = ({ open, onOk, excursion }) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={
        isOvernight(excursion)
          ? t("excursionSheet.overnightKind")
          : t("excursionSheet.kind")
      }
      title={excursion.name}
      image={excursion.image.url}
    >
      {excursion.places?.length > 0 && (
        <DetailSection title={t("excursionSheet.places")} icon={<EnvironmentOutlined />}>
          <MiniEntityList>
            {excursion.places.map((p) => (
              <ShowMiniPlace key={p.id} place={p} />
            ))}
          </MiniEntityList>
        </DetailSection>
      )}
      {excursion.activities?.length > 0 && (
        <DetailSection title={t("excursionSheet.activities")} icon={<TrophyOutlined />}>
          <MiniEntityList>
            {excursion.activities.map((a) => (
              <ShowMiniTouristActivity key={a.id} touristActivity={a} />
            ))}
          </MiniEntityList>
        </DetailSection>
      )}
      {excursion.hotels?.length > 0 && (
        <DetailSection title={t("excursionSheet.whereYouSleep")} icon={<HomeOutlined />}>
          <MiniEntityList>
            {excursion.hotels.map((h) => (
              <ShowMiniHotel key={h.id} hotel={h} />
            ))}
          </MiniEntityList>
        </DetailSection>
      )}
    </DetailModal>
  );
};

export default ShowExcursion;
