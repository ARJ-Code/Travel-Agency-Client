import { FC, useEffect, useState } from "react";
import { Alert, Descriptions, Modal, Spin, message } from "antd";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { reserveOnline } from "../../api/reserves";
import { CancellationPreview } from "../../types/payments";
import { formatMoney } from "../../common/format";
import CancellationPolicyView from "../../common/payments/CancellationPolicyView";

export interface CancelReserveModalProps {
  // the reserve to cancel; undefined closes it
  reserveId?: string;
  onCancelled: () => void;
  onClose: () => void;
}

// The tourist cancels a reserve: first what the policy of the reserve gives
// back now, then the confirmation (the refund goes back to the card).
const CancelReserveModal: FC<CancelReserveModalProps> = ({ reserveId, onCancelled, onClose }) => {
  const { t } = useTranslation("payments");
  const [preview, setPreview] = useState<CancellationPreview>();
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!reserveId) return;
    let active = true;
    setPreview(undefined);
    setError(undefined);
    reserveOnline()
      .cancellation(reserveId)
      .then((response) => {
        if (!active) return;
        if (response.ok) setPreview(response.value);
        else setError(response.message);
      });
    return () => {
      active = false;
    };
  }, [reserveId]);

  const cancel = async () => {
    setSending(true);
    const response = await reserveOnline().cancel(reserveId!);
    setSending(false);
    if (!response.ok) {
      setError(response.message);
      return;
    }
    const result = response.value!;
    message.success(
      t("cancel.cancelled", { amount: formatMoney(result.refundAmount, result.currency) })
    );
    onCancelled();
  };

  return (
    <Modal
      open={!!reserveId}
      title={t("cancel.title")}
      okText={t("cancel.confirm")}
      okButtonProps={{ danger: true, loading: sending, disabled: !preview?.canCancel }}
      cancelText={t("cancel.keep")}
      onOk={cancel}
      onCancel={onClose}
      destroyOnHidden
    >
      {error && <Alert type="error" showIcon title={error} className="mb-5" />}
      {!preview && !error && (
        <div className="payment-loading">
          <Spin />
        </div>
      )}
      {preview && (
        <>
          {preview.canCancel ? (
            <Alert
              type={preview.refundAmount > 0 ? "info" : "warning"}
              showIcon
              className="mb-5"
              title={t("cancel.refund", {
                amount: formatMoney(preview.refundAmount, preview.currency),
                percent: preview.refundPercent,
              })}
            />
          ) : (
            <Alert
              type="warning"
              showIcon
              className="mb-5"
              title={preview.reason ?? t("cancel.cannot")}
            />
          )}
          <Descriptions size="small" column={1}>
            {preview.startsAt && (
              <Descriptions.Item label={t("cancel.startsAt")}>
                {dayjs(preview.startsAt).format("DD MMM YYYY, HH:mm")}
              </Descriptions.Item>
            )}
            <Descriptions.Item label={t("cancel.policy")}>
              <CancellationPolicyView policy={preview.policy} />
            </Descriptions.Item>
          </Descriptions>
        </>
      )}
    </Modal>
  );
};

export default CancelReserveModal;
