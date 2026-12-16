import { FC, useState } from "react";
import { Button, Popconfirm, Space, Typography, message } from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  FileProtectOutlined,
  IdcardOutlined,
  PhoneOutlined,
  SolutionOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { AdminAgency } from "../../../types/admin";
import { adminAgency } from "../../../api/admin";
import { DetailFacts, DetailModal, DetailSection } from "../../../common/Showcase";
import AgencyStatusTag from "../../../common/agency/AgencyStatusTag";
import AgencyDocumentList from "../../../common/agency/AgencyDocumentList";
import { formatOptionalMoney } from "../../../common/format";
import { countryName } from "../../../common/countries";

export interface AgencyReviewProps {
  agency?: AdminAgency;
  onClose: () => void;
  // after approving it
  onReviewed: () => void;
  // asks for the reason of the rejection (the form lives in the page)
  onReject: () => void;
}

// The review of an agency by the users of the app: its whole profile, the
// documents it sent, and approving or rejecting it (with a reason) while it
// is pending, with the buttons fixed at the foot of the sheet.
const AgencyReview: FC<AgencyReviewProps> = ({ agency, onClose, onReviewed, onReject }) => {
  const { t } = useTranslation("app");
  const [approving, setApproving] = useState(false);

  if (!agency) return null;

  const date = (value: string | null) => (value ? dayjs(value).format("YYYY-MM-DD HH:mm") : "—");

  const approve = async () => {
    setApproving(true);
    const response = await adminAgency().approve(agency.id);
    setApproving(false);
    if (response.ok) {
      message.success(t("agencies.approved", { name: agency.name }));
      onReviewed();
    } else message.error(response.message);
  };

  return (
    <DetailModal
      open
      onClose={onClose}
      kind={t("agencies.kind")}
      title={agency.name}
      subtitle={<AgencyStatusTag status={agency.status} />}
    >
      {agency.logoUrl && <img className="agency-logo-preview" src={agency.logoUrl} alt="" />}
      <DetailSection title={t("agencies.identity")} icon={<IdcardOutlined />}>
        <DetailFacts
          facts={[
            { label: t("agencies.legalName"), value: agency.legalName },
            { label: t("agencies.taxId"), value: agency.taxId },
            { label: t("agencies.country"), value: countryName(agency.countryCode) },
          ]}
        />
      </DetailSection>
      <DetailSection title={t("agencies.contact")} icon={<PhoneOutlined />}>
        <DetailFacts
          facts={[
            { label: t("shared.address"), value: agency.address },
            { label: t("agencies.phone"), value: agency.phone },
            { label: t("agencies.contactEmail"), value: agency.contactEmail },
            {
              label: t("agencies.website"),
              value: agency.website ? (
                <a href={agency.website} target="_blank" rel="noopener noreferrer">
                  {agency.website}
                </a>
              ) : (
                "—"
              ),
            },
            { label: t("agencies.fax"), value: agency.faxNumber ?? "—" },
          ]}
        />
        {agency.description && (
          <Typography.Paragraph className="mt-5">{agency.description}</Typography.Paragraph>
        )}
      </DetailSection>
      <DetailSection title={t("agencies.registration")} icon={<SolutionOutlined />}>
        <DetailFacts
          facts={[
            { label: t("accounts.registered"), value: date(agency.createdAt) },
            {
              label: t("agencies.fee"),
              value: formatOptionalMoney(agency.registrationFee, agency.currency),
            },
            { label: t("agencies.reviewedAt"), value: date(agency.reviewedAt) },
          ]}
        />
        {agency.rejectionReason && (
          <Typography.Paragraph type="danger" className="mt-5">
            {t("agencies.rejectionReason", { reason: agency.rejectionReason })}
          </Typography.Paragraph>
        )}
      </DetailSection>
      <DetailSection title={t("agencies.documents")} icon={<FileProtectOutlined />}>
        <AgencyDocumentList agencyId={agency.id} />
      </DetailSection>

      {agency.status === "Pending" && (
        <Space className="agency-review-actions" wrap>
          <Popconfirm
            title={t("agencies.approveConfirm", { name: agency.name })}
            okText={t("agencies.approve")}
            onConfirm={approve}
          >
            <Button type="primary" icon={<CheckOutlined />} loading={approving}>
              {t("agencies.approve")}
            </Button>
          </Popconfirm>
          <Button danger icon={<CloseOutlined />} onClick={onReject}>
            {t("agencies.reject")}
          </Button>
        </Space>
      )}
    </DetailModal>
  );
};

export default AgencyReview;
