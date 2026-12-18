import { useContext, useEffect, useState } from "react";
import { Empty, Typography, message } from "antd";
import { useTranslation } from "react-i18next";
import { agency } from "../../../api/agency";
import { AgencyProfile } from "../../../types/agency";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import MySpin from "../../../layout/MySpin";
import CancellationPolicyCard from "./CancellationPolicyCard";

// The cancellation policy of the agency once it is approved: its admin and
// managers change it, its employees read it.
const CancellationAgency = () => {
  const { t } = useTranslation("payments");
  const { t: ta } = useTranslation("agency");
  const { user } = useContext(UserContext);
  const [profile, setProfile] = useState<AgencyProfile>();

  const canEdit = user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency;

  useEffect(() => {
    agency()
      .me()
      .then((response) => {
        if (response.ok) setProfile(response.value);
        else message.error(response.message);
      });
  }, []);

  if (!profile) return <MySpin loading />;

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("policy.title")}</Typography.Title>
      </div>
      {profile.status === "Approved" ? (
        <CancellationPolicyCard
          policy={profile.cancellationPolicy ?? null}
          canEdit={canEdit}
          onSaved={setProfile}
        />
      ) : (
        <Empty className="m-10" description={ta("profile.policyAfterApproval")} />
      )}
    </div>
  );
};

export default CancellationAgency;
