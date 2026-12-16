import { useEffect, useEffectEvent, useState } from "react";
import { Alert, Button, Space, message } from "antd";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { agency } from "../../api/agency";
import { Roles } from "../../types/auth";
import { useAgencyApproval } from "./approval";

// how often the panel asks whether the agency was approved
const REFRESH_MS = 30_000;

// The top of the agency panel while its agency is not approved: why it cannot
// sell yet and what to do. It keeps asking for the status of the agency (when
// it is shown, every 30 s and when the window gets the focus), so the panel
// unlocks as soon as the platform approves it.
const AgencyApprovalBanner = () => {
  const { t } = useTranslation("agency");
  const { pathname } = useLocation();
  const { agencyUser, status, approved, rejectionReason, setStatus, refresh } =
    useAgencyApproval();
  const [sending, setSending] = useState(false);

  const onRefresh = useEffectEvent(() => {
    refresh();
  });
  useEffect(() => {
    if (approved) return;
    onRefresh();
    const timer = window.setInterval(onRefresh, REFRESH_MS);
    window.addEventListener("focus", onRefresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onRefresh);
    };
  }, [approved]);

  if (!agencyUser || approved) return null;

  const isAdmin = agencyUser.role === Roles.AdminAgency;

  const resubmit = async () => {
    setSending(true);
    const response = await agency().resubmit();
    setSending(false);
    if (response.ok) {
      message.success(t("approval.resubmitted"));
      setStatus(response.value?.status ?? "Pending", null);
    } else message.error(response.message);
  };

  const rejected = status === "Rejected";
  const name = agencyUser.agencyName;

  return (
    <Alert
      className="agency-approval-banner"
      type={rejected ? "error" : "warning"}
      showIcon
      title={t(rejected ? "approval.rejectedTitle" : "approval.pendingTitle", { name })}
      description={
        rejected ? (
          <>
            {rejectionReason && <p>{t("approval.rejected", { reason: rejectionReason })}</p>}
            <p>{t(isAdmin ? "approval.rejectedHint" : "approval.rejectedHintMember")}</p>
          </>
        ) : (
          <p>{t("approval.pending")}</p>
        )
      }
      action={
        <Space orientation="vertical">
          {pathname !== "/agency/settings/profile" && (
            <Link to="/agency/settings/profile">
              <Button size="small">{t("approval.toProfile")}</Button>
            </Link>
          )}
          {rejected && isAdmin && (
            <Button size="small" type="primary" loading={sending} onClick={resubmit}>
              {t("approval.resubmit")}
            </Button>
          )}
        </Space>
      }
    />
  );
};

export default AgencyApprovalBanner;
