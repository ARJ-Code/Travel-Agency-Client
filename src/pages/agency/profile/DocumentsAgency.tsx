import { useContext, useEffect, useState } from "react";
import { Card, Typography, message } from "antd";
import { useTranslation } from "react-i18next";
import { agency } from "../../../api/agency";
import { AgencyProfile, UploadedAgencyDocument } from "../../../types/agency";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import AgencyDocumentList from "../../../common/agency/AgencyDocumentList";
import AgencyDocumentsUpload from "../../../common/agency/AgencyDocumentsUpload";
import MySpin from "../../../layout/MySpin";

// The documents the agency sent for its approval; while it is not approved,
// its admin and managers add more.
const DocumentsAgency = () => {
  const { t } = useTranslation("agency");
  const { user } = useContext(UserContext);
  const [profile, setProfile] = useState<AgencyProfile>();
  // remounts the list of documents after adding some
  const [version, setVersion] = useState(0);

  const canEdit = user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency;

  useEffect(() => {
    agency()
      .me()
      .then((response) => {
        if (response.ok) setProfile(response.value);
        else message.error(response.message);
      });
  }, []);

  // each uploaded document is added to the agency right away
  const attach = async (documents: UploadedAgencyDocument[]) => {
    if (documents.length === 0) return;
    const response = await agency().attachDocuments(documents.map((x) => x.id));
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    message.success(t("profile.documentsAdded"));
    setVersion((x) => x + 1);
  };

  if (!profile) return <MySpin loading />;

  const canAdd = canEdit && profile.status !== "Approved";

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("profile.documents")}</Typography.Title>
      </div>
      <Card className="m-10">
        <AgencyDocumentList key={version} agencyId={profile.id} />
        {canAdd && (
          <div className="agency-documents-add">
            <Typography.Paragraph type="secondary">{t("profile.addDocuments")}</Typography.Paragraph>
            <AgencyDocumentsUpload value={[]} onChange={attach} />
          </div>
        )}
      </Card>
    </div>
  );
};

export default DocumentsAgency;
