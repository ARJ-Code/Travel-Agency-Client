import { useContext } from "react";
import { message } from "antd";
import { useTranslation } from "react-i18next";
import { UserContext } from "../../context/UserContext";
import { UserAgencyContext } from "../../types/auth";
import { AgencyStatus } from "../../types/agency";
import { agency } from "../../api/agency";
import { isAgencyRole } from "../roles";

// Where the agency of the user is in its approval. Until it is approved its
// users only read: the panel disables what the API would refuse (403), with
// blockedReason as the tooltip. Users without an agency count as approved.
export const useAgencyApproval = () => {
  const { t } = useTranslation("agency");
  const { user, login } = useContext(UserContext);
  const agencyUser = isAgencyRole(user?.role) ? (user as UserAgencyContext) : undefined;

  const status: AgencyStatus = agencyUser?.agencyStatus ?? "Approved";
  const approved = status === "Approved";

  // the session keeps the status of its login: update it without a new login
  const setStatus = (agencyStatus: AgencyStatus, rejectionReason: string | null) => {
    if (!agencyUser) return;
    const updated: UserAgencyContext = { ...agencyUser, agencyStatus, rejectionReason };
    login(updated);
  };

  // the app may have approved (or rejected) the agency since the login: the
  // same token works for its writes, only the session here is stale
  const refresh = async () => {
    if (!agencyUser) return;
    const response = await agency().me();
    if (!response.ok || !response.value) return;
    const { status: current, rejectionReason } = response.value;
    if (current === agencyUser.agencyStatus && rejectionReason === agencyUser.rejectionReason)
      return;
    if (current === "Approved") message.success(t("approval.approved"));
    setStatus(current, rejectionReason ?? null);
  };

  return {
    agencyUser,
    status,
    approved,
    rejectionReason: agencyUser?.rejectionReason ?? null,
    blockedReason: approved ? undefined : t(`approval.blocked.${status}`),
    setStatus,
    refresh,
  };
};
