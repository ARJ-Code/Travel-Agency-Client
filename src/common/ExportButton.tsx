import { useState } from "react";
import { Button, Dropdown, message } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { ExportFormat } from "../api/fetch";
import { ApiResponse } from "../types/api";
import { useIsMobile } from "./responsive";

export interface ExportButtonProps {
  // downloads the file of the format; its error is shown
  onExport: (format: ExportFormat) => Promise<ApiResponse<void>>;
  disabled?: boolean;
}

// Exports the rows of a table or a dashboard as CSV or Excel, as the API
// writes them (the current query of the table: filters, order and page)
const ExportButton = ({ onExport, disabled }: ExportButtonProps) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(false);

  const download = async (format: ExportFormat) => {
    setLoading(true);
    const response = await onExport(format);
    setLoading(false);
    if (!response.ok) message.error(response.message);
  };

  return (
    <Dropdown
      disabled={disabled || loading}
      trigger={["click"]}
      menu={{
        items: [
          { key: "csv", label: t("export.csv") },
          { key: "xlsx", label: t("export.xlsx") },
        ],
        onClick: ({ key }) => download(key as ExportFormat),
      }}
    >
      <Button icon={<DownloadOutlined />} loading={loading} aria-label={t("export.title")}>
        {!isMobile && t("export.title")}
      </Button>
    </Dropdown>
  );
};

export default ExportButton;
