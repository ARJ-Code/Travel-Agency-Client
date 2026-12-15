import { FC } from "react";
import { useTranslation } from "react-i18next";
import { FileTextOutlined } from "@ant-design/icons";
import { TouristActivity } from "../../../types/services";
import { DetailModal, DetailSection, MiniEntity } from "../../../common/Showcase";

export interface ShowTouristActivityProps {
  open: boolean;
  onOk: () => void;
  touristActivity: TouristActivity;
}

export const ShowMiniTouristActivity: FC<{
  touristActivity: TouristActivity;
}> = ({ touristActivity }) => {
  const { t } = useTranslation("catalog");

  return (
    <MiniEntity
      kind={t("activitySheet.kind")}
      title={touristActivity.name}
      subtitle={touristActivity.description}
      image={touristActivity.image.url}
    />
  );
};

const ShowTouristActivity: FC<ShowTouristActivityProps> = ({
  open,
  onOk,
  touristActivity,
}) => {
  const { t } = useTranslation("catalog");

  return (
    <DetailModal
      open={open}
      onClose={onOk}
      kind={t("activitySheet.kind")}
      title={touristActivity.name}
      image={touristActivity.image.url}
    >
      <DetailSection title={t("activitySheet.about")} icon={<FileTextOutlined />}>
        {touristActivity.description}
      </DetailSection>
    </DetailModal>
  );
};

export default ShowTouristActivity;
