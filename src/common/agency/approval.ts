import { useContext } from "react";
import { message } from "antd";
import { useTranslation } from "react-i18next";
import { UserContext } from "../../context/UserContext";
import { UserAgencyContext } from "../../types/auth";
import { AgencyStatus } from "../../types/agency";
import { agency } from "../../api/agency";
import { isAgencyRole } from "../roles";

// Where the agency of the user is in its approval and its payments. Until it is
// approved, while its registration fee is pending and while a settlement it
// owes is overdue, its users only read: the panel disables what the API would
// refuse (403), with blockedReason as the tooltip. Users without an agency
// count as approved.
export const useAgencyApproval = () => {
  const { t } = useTranslation("agency");
  const { t: tp } = useTranslation("payments");
  const { user, login } = useContext(UserContext);
  const agencyUser = isAgencyRole(user?.role) ? (user as UserAgencyContext) : undefined;

  const status: AgencyStatus = agencyUser?.agencyStatus ?? "Approved";
  const approved = status === "Approved";
  const feePending = approved && !!agencyUser?.feePending;
  const overdue = approved && !feePending && !!agencyUser?.settlementOverdue;

  // the session keeps what its login said: update it without a new login
  const update = (changes: Partial<UserAgencyContext>) => {
    if (!agencyUser) return;
    login({ ...agencyUser, ...changes } as UserAgencyContext);
  };

  const setStatus = (agencyStatus: AgencyStatus, rejectionReason: string | null) =>
    update({ agencyStatus, rejectionReason });

  // the app may have approved (or rejected) the agency since the login, or the
  // fee may have been paid: the same token works for its writes, only the
  // session here is stale
  const refresh = async () => {
    if (!agencyUser) return;
    const response = await agency().me();
    if (!response.ok || !response.value) return;
    const { status: current, rejectionReason, feePending: pending } = response.value;
    const reason = rejectionReason ?? null;
    if (
      current === agencyUser.agencyStatus &&
      reason === agencyUser.rejectionReason &&
      !!pending === !!agencyUser.feePending
    )
      return;
    if (current === "Approved" && agencyUser.agencyStatus !== "Approved")
      message.success(t("approval.approved"));
    update({ agencyStatus: current, rejectionReason: reason, feePending: !!pending });
  };

  const blockedReason = !approved
    ? t(`approval.blocked.${status}`)
    : feePending
      ? tp("blocked.feePending")
      : overdue
        ? tp("blocked.overdue")
        : undefined;

  return {
    agencyUser,
    status,
    approved,
    feePending,
    overdue,
    rejectionReason: agencyUser?.rejectionReason ?? null,
    blockedReason,
    setStatus,
    // the fee was paid: the panel works at once
    setFeePaid: () => update({ feePending: false }),
    setOverdue: (settlementOverdue: boolean) => update({ settlementOverdue }),
    refresh,
  };
};
