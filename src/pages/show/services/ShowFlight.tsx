import { FC } from "react";
import { useTranslation } from "react-i18next";
import { SendOutlined } from "@ant-design/icons";
import { Flight } from "../../../types/services";
import { buildDuration } from "../../../common/format";
import { ShowMiniCity } from "./ShowCity";
import {
  DetailFacts,
  DetailModal,
  DetailSection,
  MiniEntity,
  MiniEntityList,
} from "../../../common/Showcase";

export interface ShowFlightProps {
  open: boolean;
  onOk: () => void;
  flight: Flight;
}

export interface ShowMiniFlightProps {
  flight: Flight;
}

export const ShowMiniFlight: FC<ShowMiniFlightProps> = ({ flight }) => {
  const { t } = useTranslation("catalog");

  return (
    <MiniEntity
      kind={t("flightSheet.kind")}
      icon={<SendOutlined />}
      title={t("flightSheet.route", {
        origin: flight.origin.name,
        destination: flight.destination.name,
      })}
      subtitle={`${flight.company}, ${buildDuration(flight)}`}
    />
  );
};


const ShowFlight: FC<ShowFlightProps> = ({ open, onOk, flight }) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("flightSheet.kind")}
      title={t("flightSheet.route", {
        origin: flight.origin.name,
        destination: flight.destination.name,
      })}
      subtitle={flight.company}
    >
      <DetailFacts facts={[{ label: t("flightSheet.duration"), value: buildDuration(flight) }]} />
      <DetailSection title={t("flightSheet.routeSection")} icon={<SendOutlined />}>
        <MiniEntityList>
          <ShowMiniCity city={flight.origin} ribbon={t("flightSheet.from")} />
          <ShowMiniCity city={flight.destination} ribbon={t("flightSheet.to")} />
        </MiniEntityList>
      </DetailSection>
    </DetailModal>
  );
};

export default ShowFlight;
