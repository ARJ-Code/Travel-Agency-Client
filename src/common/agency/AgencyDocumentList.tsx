import { FC, useEffect, useState } from "react";
import { List, Space, Tag, Typography } from "antd";
import { FileOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { agencyDocument } from "../../api/agency";
import { AgencyDocument } from "../../types/agency";

// The documents an agency sent for its approval, read-only: each one opens
// its file in a new tab.
const AgencyDocumentList: FC<{ agencyId: string }> = ({ agencyId }) => {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState<AgencyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let current = true;
    agencyDocument()
      .get({
        filter: { agencyId: { eq: { type: "guid", value: agencyId } } },
        orderBy: [["createdAt", "desc"]],
        top: 100,
      })
      .then((response) => {
        if (!current) return;
        if (response.ok) setDocuments(response.value ?? []);
        else setError(response.message);
        setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [agencyId]);

  if (error) return <Typography.Text type="danger">{error}</Typography.Text>;

  return (
    <List
      size="small"
      loading={loading}
      dataSource={documents}
      locale={{ emptyText: t("agencyDocuments.none") }}
      renderItem={(doc) => (
        <List.Item>
          <Space wrap>
            <FileOutlined />
            <a href={doc.url} target="_blank" rel="noopener noreferrer">
              {doc.name}
            </a>
            <Tag>{t(`agencyDocuments.types.${doc.type}`)}</Tag>
            <Typography.Text type="secondary">
              {dayjs(doc.createdAt).format("YYYY-MM-DD")}
            </Typography.Text>
          </Space>
        </List.Item>
      )}
    />
  );
};

export default AgencyDocumentList;
