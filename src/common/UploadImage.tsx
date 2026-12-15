import { Button, Upload, message } from "antd";
import { currentLanguage } from "../i18n";
import { upload } from "../api/image";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { FC, useEffect, useState } from "react";
import { Image } from "../types/api";
import { UploadOutlined } from "@ant-design/icons";

const UploadImage: FC<{
  image?: Image;
  setImage: (image?: Image) => void;
}> = ({ image, setImage }) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  useEffect(() => {
    if (image) {
      setFileList([
        {
          uid: image.id.toString(),
          name: image.name,
          status: "done",
          url: image.url,
        } as UploadFile,
      ]);
    } else setFileList([]);
  }, [image]);

  const uploadProps = {
    action: upload(),
    headers: { "Accept-Language": currentLanguage() },
    accept: "image/*",
    fileList,
    onChange(info: UploadChangeParam) {
      try {
        if (info.file.status === "uploading") {
          setFileList([info.file]);
        }
        if (info.file.status === "removed") {
          if (image) setImage(undefined);
          else setFileList([]);
        }
        if (info.file.status === "done") {
          message.success(`${info.file.name} file uploaded successfully`);
          // 201 with the image itself
          setImage(info.file.response);
        }
        if (info.file.status === "error") {
          // ProblemDetails
          const problem = info.file.response;
          message.error(problem?.detail ?? problem?.title ?? "Upload failed");
          setFileList([info.file]);
        }
      } catch {
        message.error("Connection error");
        setFileList([info.file]);
      }
    },
  };

  return (
    <Upload listType="picture" {...uploadProps}>
      <Button icon={<UploadOutlined />}>Upload Image</Button>
    </Upload>
  );
};

export default UploadImage;
