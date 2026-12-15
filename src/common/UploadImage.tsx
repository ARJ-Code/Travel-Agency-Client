import { Button, Upload, message } from "antd";
import { currentLanguage } from "../i18n";
import { upload } from "../api/image";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { FC, useEffect, useState } from "react";
import { Image } from "../types/api";
import { UploadOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

const UploadImage: FC<{
  image?: Image;
  setImage: (image?: Image) => void;
}> = ({ image, setImage }) => {
  const { t } = useTranslation();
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
          message.success(t("uploadImage.uploaded", { name: info.file.name }));
          // 201 with the image itself
          setImage(info.file.response);
        }
        if (info.file.status === "error") {
          // ProblemDetails
          const problem = info.file.response;
          message.error(problem?.detail ?? problem?.title ?? t("uploadImage.failed"));
          setFileList([info.file]);
        }
      } catch {
        message.error(t("uploadImage.connectionError"));
        setFileList([info.file]);
      }
    },
  };

  return (
    <Upload listType="picture" {...uploadProps}>
      <Button icon={<UploadOutlined />}>{t("uploadImage.upload")}</Button>
    </Upload>
  );
};

export default UploadImage;
