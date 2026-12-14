import { FC } from "react";
import {
  CompassOutlined,
  FileTextOutlined,
  HomeOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { getPackagePrice } from "../../../common/packages/functions";
import { Package } from "../../../types/packages";
import ShowMiniOffer from "./ShowMiniOffer";
import {
  DetailFacts,
  DetailModal,
  DetailSection,
  MiniEntityList,
} from "../../../common/Showcase";
import { Offer } from "../../../types/offers";
import { packageImage } from "../../../common/format";

export interface ShowPackageProps {
  open: boolean;
  onOk: () => void;
  packageOffer: Package;
}

const OfferList: FC<{ offers: Offer[] }> = ({ offers }) => (
  <MiniEntityList>
    {offers.map((o) => (
      <ShowMiniOffer key={o.id} offer={o} />
    ))}
  </MiniEntityList>
);

const ShowPackage: FC<ShowPackageProps> = ({ open, onOk, packageOffer }) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Package"
    title={packageOffer.name}
    image={packageImage(packageOffer)}
  >
    <DetailFacts
      facts={[
        {
          label: "Price",
          value: `$ ${getPackagePrice(packageOffer).toFixed(2)}`,
        },
        { label: "Discount", value: `${packageOffer.discount} %` },
      ]}
    />
    <DetailSection title="About" icon={<FileTextOutlined />}>
      {packageOffer.description}
    </DetailSection>
    {packageOffer.hotelOffers.length > 0 && (
      <DetailSection title="Hotels" icon={<HomeOutlined />}>
        <OfferList offers={packageOffer.hotelOffers} />
      </DetailSection>
    )}
    {packageOffer.excursionOffers.length > 0 && (
      <DetailSection title="Excursions" icon={<CompassOutlined />}>
        <OfferList offers={packageOffer.excursionOffers} />
      </DetailSection>
    )}
    {packageOffer.flightOffers.length > 0 && (
      <DetailSection title="Flights" icon={<SendOutlined />}>
        <OfferList offers={packageOffer.flightOffers} />
      </DetailSection>
    )}
  </DetailModal>
);

export default ShowPackage;
