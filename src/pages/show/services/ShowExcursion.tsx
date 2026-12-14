import { FC } from "react";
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

const excursionKind = (excursion: Excursion) =>
  excursion.hotels?.length ? "Overnight excursion" : "Excursion";

export const ShowMiniExcursion: FC<ShowMiniExcursionProps> = ({
  excursion,
}) => (
  <MiniEntity
    kind={excursionKind(excursion)}
    title={excursion.name}
    image={excursion.image.url}
  />
);

const ShowExcursion: FC<ShowExcursionProps> = ({ open, onOk, excursion }) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind={excursionKind(excursion)}
    title={excursion.name}
    image={excursion.image.url}
  >
    {excursion.places?.length > 0 && (
      <DetailSection title="Places" icon={<EnvironmentOutlined />}>
        <MiniEntityList>
          {excursion.places.map((p) => (
            <ShowMiniPlace key={p.id} place={p} />
          ))}
        </MiniEntityList>
      </DetailSection>
    )}
    {excursion.activities?.length > 0 && (
      <DetailSection title="Activities" icon={<TrophyOutlined />}>
        <MiniEntityList>
          {excursion.activities.map((a) => (
            <ShowMiniTouristActivity key={a.id} touristActivity={a} />
          ))}
        </MiniEntityList>
      </DetailSection>
    )}
    {excursion.hotels?.length > 0 && (
      <DetailSection title="Where you sleep" icon={<HomeOutlined />}>
        <MiniEntityList>
          {excursion.hotels.map((h) => (
            <ShowMiniHotel key={h.id} hotel={h} />
          ))}
        </MiniEntityList>
      </DetailSection>
    )}
  </DetailModal>
);

export default ShowExcursion;
