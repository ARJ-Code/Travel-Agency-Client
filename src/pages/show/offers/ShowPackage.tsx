import { FC } from "react";
import { useTranslation } from "react-i18next";
import {
  CompassOutlined,
  FileTextOutlined,
  HomeOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { Package } from "../../../types/packages";
import ShowMiniOffer from "./ShowMiniOffer";
import {
  DetailFacts,
  DetailModal,
  DetailSection,
  MiniEntityList,
} from "../../../common/Showcase";
import { Offer } from "../../../types/offers";
import { formatMoney, packageImage } from "../../../common/format";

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

const ShowPackage: FC<ShowPackageProps> = ({ open, onOk, packageOffer }) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("packageSheet.kind")}
      title={packageOffer.name}
      image={packageImage(packageOffer)}
    >
      <DetailFacts
        facts={[
          {
            label: t("packageSheet.price"),
            value: formatMoney(packageOffer.price, packageOffer.currency),
          },
          { label: t("packageSheet.discount"), value: `${packageOffer.discount} %` },
        ]}
      />
      <DetailSection title={t("packageSheet.about")} icon={<FileTextOutlined />}>
        {packageOffer.description}
      </DetailSection>
      {packageOffer.hotelOffers.length > 0 && (
        <DetailSection title={t("packageSheet.hotels")} icon={<HomeOutlined />}>
          <OfferList offers={packageOffer.hotelOffers} />
        </DetailSection>
      )}
      {packageOffer.excursionOffers.length > 0 && (
        <DetailSection title={t("packageSheet.excursions")} icon={<CompassOutlined />}>
          <OfferList offers={packageOffer.excursionOffers} />
        </DetailSection>
      )}
      {packageOffer.flightOffers.length > 0 && (
        <DetailSection title={t("packageSheet.flights")} icon={<SendOutlined />}>
          <OfferList offers={packageOffer.flightOffers} />
        </DetailSection>
      )}
    </DetailModal>
  );
};

export default ShowPackage;
