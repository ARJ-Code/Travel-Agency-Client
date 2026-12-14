import { FC } from "react";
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

export const ShowMiniFlight: FC<ShowMiniFlightProps> = ({ flight }) => (
  <MiniEntity
    kind="Flight"
    icon={<SendOutlined />}
    title={`${flight.origin.name} to ${flight.destination.name}`}
    subtitle={`${flight.company}, ${buildDuration(flight)}`}
  />
);


const ShowFlight: FC<ShowFlightProps> = ({ open, onOk, flight }) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Flight"
    title={`${flight.origin.name} to ${flight.destination.name}`}
    subtitle={flight.company}
  >
    <DetailFacts facts={[{ label: "Duration", value: buildDuration(flight) }]} />
    <DetailSection title="Route" icon={<SendOutlined />}>
      <MiniEntityList>
        <ShowMiniCity city={flight.origin} ribbon="From" />
        <ShowMiniCity city={flight.destination} ribbon="To" />
      </MiniEntityList>
    </DetailSection>
  </DetailModal>
);

export default ShowFlight;
