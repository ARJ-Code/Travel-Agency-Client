import { FC } from "react";
import { Offer } from "../../../types/offers";
import { offerTypeLabel } from "../../../common/offers/functions";
import { MiniEntity } from "../../../common/Showcase";

export interface ShowminiOfferProps {
  offer: Offer;
}

const ShowMiniOffer: FC<ShowminiOfferProps> = ({ offer }) => (
  <MiniEntity
    kind={offerTypeLabel(offer.type)}
    title={offer.name}
    subtitle={offer.description}
    image={offer.image.url}
  />
);

export default ShowMiniOffer;
