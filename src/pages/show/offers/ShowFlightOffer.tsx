import { FC } from "react";
import { SendOutlined } from "@ant-design/icons";
import { FlightOfferType } from "../../../types/offers";
import { ShowMiniFlight } from "../services/ShowFlight";
import { DetailModal, DetailSection } from "../../../common/Showcase";
import { OfferDetailCommon } from "./offerDetail";

export interface ShowFlightOfferProps {
  open: boolean;
  onOk: () => void;
  flightOffer: FlightOfferType;
}

const ShowFlightOffer: FC<ShowFlightOfferProps> = ({
  open,
  onOk,
  flightOffer,
}) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Flight offer"
    title={flightOffer.name}
    image={flightOffer.image.url}
  >
    <OfferDetailCommon
      offer={flightOffer}
      facilities={flightOffer.facilities}
    />
    <DetailSection title="Flight" icon={<SendOutlined />}>
      <ShowMiniFlight flight={flightOffer.flight} />
    </DetailSection>
  </DetailModal>
);

export default ShowFlightOffer;
