import { FC, useState } from "react";
import { Button, List, Select, Space, Tag, Upload, message } from "antd";
import { DeleteOutlined, FileOutlined, UploadOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { agencyDocument } from "../../api/agency";
import {
  AgencyDocumentType,
  agencyDocumentTypes,
  UploadedAgencyDocument,
} from "../../types/agency";

// what the API takes: pdf, jpg, jpeg or png, up to 10 MB
const allowedExtensions = ["pdf", "jpg", "jpeg", "png"];
const maxSize = 10 * 1024 * 1024;

const documentProblem = (file: File): "invalidType" | "tooLarge" | undefined => {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedExtensions.includes(extension)) return "invalidType";
  if (file.size > maxSize) return "tooLarge";
  return undefined;
};

// The documents of an agency for its approval (license, certificates...), as
// a form control: each file is uploaded as soon as it is chosen, with the
// kind picked beside the button, and the value is the list of the uploaded
// ones (their ids go with the registration).
const AgencyDocumentsUpload: FC<{
  value?: UploadedAgencyDocument[];
  onChange?: (documents: UploadedAgencyDocument[]) => void;
}> = ({ value = [], onChange }) => {
  const { t } = useTranslation();
  const [type, setType] = useState<AgencyDocumentType>("License");
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    const problem = documentProblem(file);
    if (problem) {
      message.error(t(`agencyDocuments.${problem}`));
      return;
    }

    setUploading(true);
    const response = await agencyDocument().upload(file, type);
    setUploading(false);
    if (response.ok && response.value) {
      message.success(t("agencyDocuments.uploaded", { name: response.value.name }));
      onChange?.([...value, response.value]);
    } else message.error(response.message);
  };

  return (
    <div className="agency-documents-upload">
      <Space.Compact block>
        <Select<AgencyDocumentType>
          value={type}
          onChange={setType}
          aria-label={t("agencyDocuments.type")}
          options={agencyDocumentTypes.map((x) => ({
            value: x,
            label: t(`agencyDocuments.types.${x}`),
          }))}
          style={{ minWidth: 200 }}
        />
        <Upload
          accept=".pdf,.jpg,.jpeg,.png"
          showUploadList={false}
          // uploaded here, not by antd
          beforeUpload={(file) => {
            upload(file);
            return false;
          }}
        >
          <Button icon={<UploadOutlined />} loading={uploading}>
            {t("agencyDocuments.upload")}
          </Button>
        </Upload>
      </Space.Compact>
      {value.length > 0 && (
        <List
          size="small"
          className="agency-documents-list"
          dataSource={value}
          renderItem={(doc) => (
            <List.Item
              actions={[
                <Button
                  key="remove"
                  type="text"
                  icon={<DeleteOutlined />}
                  aria-label={t("agencyDocuments.remove", { name: doc.name })}
                  onClick={() => onChange?.(value.filter((x) => x.id !== doc.id))}
                />,
              ]}
            >
              <Space>
                <FileOutlined />
                <span>{doc.name}</span>
                <Tag>{t(`agencyDocuments.types.${doc.type}`)}</Tag>
              </Space>
            </List.Item>
          )}
        />
      )}
    </div>
  );
};

export default AgencyDocumentsUpload;
