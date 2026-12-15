import { FC } from "react";
import { useTranslation } from "react-i18next";
import { CompassOutlined } from "@ant-design/icons";
import { ExcursionOfferType } from "../../../types/offers";
import { ShowMiniExcursion } from "../services/ShowExcursion";
import { DetailModal, DetailSection } from "../../../common/Showcase";
import { OfferDetailCommon } from "./offerDetail";

export interface ShowExcursionOfferProps {
  open: boolean;
  onOk: () => void;
  excursionOffer: ExcursionOfferType;
}

const ShowExcursionOffer: FC<ShowExcursionOfferProps> = ({
  open,
  onOk,
  excursionOffer,
}) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("excursionOfferSheet.kind")}
      title={excursionOffer.name}
      image={excursionOffer.image.url}
    >
      <OfferDetailCommon
        offer={excursionOffer}
        facilities={excursionOffer.facilities}
      />
      <DetailSection title={t("excursionOfferSheet.excursion")} icon={<CompassOutlined />}>
        <ShowMiniExcursion excursion={excursionOffer.excursion} />
      </DetailSection>
    </DetailModal>
  );
};

export default ShowExcursionOffer;
