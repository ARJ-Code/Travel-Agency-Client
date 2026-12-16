import { useContext, useEffect, useState } from "react";
import { Button, Card, Form, Space, Tag, Typography, message } from "antd";
import { FileTextOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { agency, agencyFeePayment } from "../../../api/agency";
import {
  AgencyProfile,
  AgencyProfileForm,
  UploadedAgencyDocument,
} from "../../../types/agency";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import { showApiErrors } from "../../../common/apiErrors";
import { formatMoney } from "../../../common/format";
import AgencyProfileFields from "../../../common/agency/AgencyProfileFields";
import AgencyStatusTag from "../../../common/agency/AgencyStatusTag";
import AgencyDocumentList from "../../../common/agency/AgencyDocumentList";
import AgencyDocumentsUpload from "../../../common/agency/AgencyDocumentsUpload";
import MySpin from "../../../layout/MySpin";
import CancellationPolicyCard from "./CancellationPolicyCard";

const toForm = (profile: AgencyProfile): AgencyProfileForm => ({
  name: profile.name,
  legalName: profile.legalName,
  taxId: profile.taxId,
  country: profile.country,
  address: profile.address,
  phone: profile.phone,
  contactEmail: profile.contactEmail,
  website: profile.website ?? undefined,
  description: profile.description ?? undefined,
  faxNumber: profile.faxNumber ?? undefined,
  logoId: profile.logoId ?? undefined,
});

// The profile of the agency of the user. Its admin and managers edit how to
// contact it, its description and its logo; the name, legal name, tax id and
// country only change through the platform. Read-only for its employees.
// Below, the documents it sent for its approval; while it is not approved,
// its admin and managers add more.
const ProfileAgency = () => {
  const { t } = useTranslation("agency");
  const { t: tp } = useTranslation("payments");
  const { user } = useContext(UserContext);
  const [form] = Form.useForm<AgencyProfileForm>();
  const [profile, setProfile] = useState<AgencyProfile>();
  const [saving, setSaving] = useState(false);
  // remounts the list of documents after adding some
  const [documentsVersion, setDocumentsVersion] = useState(0);

  const canEdit = user?.role === Roles.AdminAgency || user?.role === Roles.ManagerAgency;

  useEffect(() => {
    agency()
      .me()
      .then((response) => {
        if (!response.ok) {
          message.error(response.message);
          return;
        }
        setProfile(response.value);
        form.setFieldsValue(toForm(response.value!));
      });
  }, [form]);

  const save = async (values: AgencyProfileForm) => {
    setSaving(true);
    const response = await agency().updateMe({
      address: values.address,
      phone: values.phone,
      contactEmail: values.contactEmail,
      website: values.website || undefined,
      description: values.description || undefined,
      faxNumber: values.faxNumber ?? undefined,
      logoId: values.logoId ?? undefined,
    });
    setSaving(false);

    if (!response.ok) {
      showApiErrors(form, response);
      return;
    }
    setProfile(response.value);
    form.setFieldsValue(toForm(response.value!));
    message.success(t("profile.saved"));
  };

  // each uploaded document is added to the agency right away
  const attach = async (documents: UploadedAgencyDocument[]) => {
    if (documents.length === 0) return;
    const response = await agency().attachDocuments(documents.map((x) => x.id));
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    message.success(t("profile.documentsAdded"));
    setDocumentsVersion((x) => x + 1);
  };

  const feeReceipt = async () => {
    const response = await agencyFeePayment().receipt();
    if (!response.ok) message.error(response.message);
  };

  if (!profile) return <MySpin loading />;

  const canAddDocuments = canEdit && profile.status !== "Approved";

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("profile.title")}</Typography.Title>
      </div>
      <Card
        className="m-10"
        title={
          <span className="agency-profile-heading">
            {profile.name} <AgencyStatusTag status={profile.status} />
          </span>
        }
        extra={
          <Space wrap size={4}>
            <Typography.Text type="secondary">
              {t("profile.fee", {
                fee: formatMoney(profile.registrationFee, profile.currency),
              })}
            </Typography.Text>
            {profile.feePending && <Tag color="gold">{tp("fee.pendingTag")}</Tag>}
            {profile.feePaidAt && (
              <>
                <Tag color="green">
                  {tp("fee.paidAt", { date: dayjs(profile.feePaidAt).format("YYYY-MM-DD") })}
                </Tag>
                {canEdit && (
                  <Button size="small" icon={<FileTextOutlined />} onClick={feeReceipt}>
                    {tp("fee.receipt")}
                  </Button>
                )}
              </>
            )}
          </Space>
        }
      >
        {!canEdit && (
          <Typography.Paragraph type="secondary">{t("profile.readOnly")}</Typography.Paragraph>
        )}
        <Form
          layout="vertical"
          form={form}
          onFinish={save}
          className="form-grid"
          requiredMark={canEdit ? "optional" : false}
        >
          <AgencyProfileFields
            sensitive="readonly"
            disabled={!canEdit}
            logoUrl={profile.logoUrl}
          />
          {canEdit && (
            <Form.Item className="span-2">
              <Button type="primary" htmlType="submit" loading={saving}>
                {t("profile.save")}
              </Button>
            </Form.Item>
          )}
        </Form>
      </Card>
      {profile.status === "Approved" && (
        <CancellationPolicyCard
          policy={profile.cancellationPolicy ?? null}
          canEdit={canEdit}
          onSaved={setProfile}
        />
      )}
      <Card className="m-10" title={t("profile.documents")}>
        <AgencyDocumentList key={documentsVersion} agencyId={profile.id} />
        {canAddDocuments && (
          <div className="agency-documents-add">
            <Typography.Paragraph type="secondary">{t("profile.addDocuments")}</Typography.Paragraph>
            <AgencyDocumentsUpload value={[]} onChange={attach} />
          </div>
        )}
      </Card>
    </div>
  );
};

export default ProfileAgency;
