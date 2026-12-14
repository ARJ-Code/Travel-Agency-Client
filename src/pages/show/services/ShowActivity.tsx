import { FC } from "react";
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
}> = ({ touristActivity }) => (
  <MiniEntity
    kind="Activity"
    title={touristActivity.name}
    subtitle={touristActivity.description}
    image={touristActivity.image.url}
  />
);

const ShowTouristActivity: FC<ShowTouristActivityProps> = ({
  open,
  onOk,
  touristActivity,
}) => (
  <DetailModal
    open={open}
    onClose={onOk}
    kind="Activity"
    title={touristActivity.name}
    image={touristActivity.image.url}
  >
    <DetailSection title="About" icon={<FileTextOutlined />}>
      {touristActivity.description}
    </DetailSection>
  </DetailModal>
);

export default ShowTouristActivity;
