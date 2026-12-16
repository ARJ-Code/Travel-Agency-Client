import { FC, ReactNode, useState } from "react";
import { Button, Tooltip, message } from "antd";
import { ApiResponse } from "../../types/api";

export interface DocumentButtonProps {
  label: string;
  icon: ReactNode;
  // downloads the file (apiDownload); its error is shown
  download: () => Promise<ApiResponse<void>>;
}

// An icon button that downloads a PDF of the API (receipt, ticket) with the
// session, busy while it comes.
const DocumentButton: FC<DocumentButtonProps> = ({ label, icon, download }) => {
  const [loading, setLoading] = useState(false);

  const onClick = async () => {
    setLoading(true);
    const response = await download();
    setLoading(false);
    if (!response.ok) message.error(response.message);
  };

  return (
    <Tooltip title={label}>
      <Button type="text" icon={icon} aria-label={label} loading={loading} onClick={onClick} />
    </Tooltip>
  );
};

export default DocumentButton;
