import { FC, useEffect, useEffectEvent, useRef, useState } from "react";
import { Alert } from "antd";
import { useTranslation } from "react-i18next";
import { detectorClass } from "./barcode";

export interface QrScannerProps {
  onDetected: (value: string) => void;
}

// The camera (the back one on phones) reading QR codes until it finds one.
const QrScanner: FC<QrScannerProps> = ({ onDetected }) => {
  const { t } = useTranslation("payments");
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string>();
  const detected = useEffectEvent((value: string) => onDetected(value));
  const failed = useEffectEvent(() => setError(t("check.cameraError")));

  // the camera starts once, when the scanner is shown, and stops when it goes
  useEffect(() => {
    const Detector = detectorClass();
    if (!Detector) return;
    const detector = new Detector({ formats: ["qr_code"] });
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    let active = true;

    const scan = async () => {
      if (!active || !video.current) return;
      try {
        const codes = await detector.detect(video.current);
        if (codes.length > 0 && active) {
          detected(codes[0].rawValue);
          return;
        }
      } catch {
        // the video may not have a frame yet
      }
      timer = window.setTimeout(scan, 300);
    };

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then(async (media) => {
        if (!active) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        if (video.current) {
          video.current.srcObject = media;
          await video.current.play().catch(() => {});
        }
        scan();
      })
      .catch(() => failed());

    return () => {
      active = false;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  if (error) return <Alert type="warning" showIcon title={error} />;
  return <video ref={video} className="qr-video" muted playsInline />;
};

export default QrScanner;
