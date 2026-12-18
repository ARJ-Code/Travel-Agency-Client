import { FC } from "react";
import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import { CancellationTier } from "../../types/payments";

export interface CancellationPolicyViewProps {
  policy: CancellationTier[];
  // the platform's, because the agency has none of its own
  isDefault?: boolean;
}

// The steps of a cancellation policy, the earliest first: "Until 7 days before
// the trip: 100% back", and nothing back after the last one.
const CancellationPolicyView: FC<CancellationPolicyViewProps> = ({ policy, isDefault }) => {
  const { t } = useTranslation("payments");
  const tiers = [...policy].sort((a, b) => b.daysBefore - a.daysBefore);

  return (
    <div className="cancellation-policy">
      {tiers.length === 0 ? (
        <Typography.Text type="secondary">{t("policy.noRefund")}</Typography.Text>
      ) : (
        <ul>
          {tiers.map((tier) => (
            <li key={tier.daysBefore}>
              {t("policy.tier", { count: tier.daysBefore, percent: tier.refundPercent })}
            </li>
          ))}
          <li>{t("policy.after")}</li>
        </ul>
      )}
      {isDefault && (
        <Typography.Text type="secondary" className="cancellation-policy-default">
          {t("policy.platformDefault")}
        </Typography.Text>
      )}
    </div>
  );
};

export default CancellationPolicyView;
