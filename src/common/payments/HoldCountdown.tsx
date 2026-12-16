import { FC, useEffect, useEffectEvent, useState } from "react";
import { Typography } from "antd";
import { ClockCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

export interface HoldCountdownProps {
  // ISO 8601 instant: until when the places are held
  expiresAt: string;
  onExpired?: () => void;
}

const pad = (n: number) => `${n}`.padStart(2, "0");

// How long a reserve pending payment keeps its places: mm:ss, every second,
// then that the hold expired.
const HoldCountdown: FC<HoldCountdownProps> = ({ expiresAt, onExpired }) => {
  const { t } = useTranslation("payments");
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, dayjs(expiresAt).valueOf() - now);
  const expired = useEffectEvent(() => onExpired?.());

  useEffect(() => {
    if (left <= 0) {
      expired();
      return;
    }
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  if (left <= 0)
    return (
      <Typography.Text type="danger" className="hold-countdown">
        <ClockCircleOutlined /> {t("hold.expired")}
      </Typography.Text>
    );

  const seconds = Math.floor(left / 1000);
  return (
    <Typography.Text type="warning" className="hold-countdown">
      <ClockCircleOutlined />{" "}
      {t("hold.left", { time: `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}` })}
    </Typography.Text>
  );
};

export default HoldCountdown;
