import { FC, useEffect, useState } from "react";
import { Form, Input, message } from "antd";
import { TouristActivityFormType } from "../../../types/services";
import { Image } from "../../../types/api";
import UploadImage from "../../../common/UploadImage";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { useTranslation } from "react-i18next";

export interface TouristActivityFormData {
  name: string;
  description: string;
  image: Image;
}

export type TouristActivityFormProps = EntityFormProps<
  TouristActivityFormType,
  TouristActivityFormData
>;

const TouristActivityForm: FC<TouristActivityFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<TouristActivityFormData>();
  const [image, setImage] = useState<Image>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (values) form.setFieldsValue(values);
    setImage(values?.image);
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? t("activityForm.edit") : t("activityForm.new")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("shared.saveChanges") : t("activityForm.create")}
      onFinish={async (values) => {
        if (!image) {
          message.error(t("activityForm.uploadImage"));
          return;
        }
        return onOk({
          name: values.name,
          description: values.description,
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input placeholder={t("activityForm.namePlaceholder")} />
      </Form.Item>
      <Form.Item
        name="description"
        label={t("shared.description")}
        className="span-2"
        rules={[{ required: true, message: t("shared.introduceDescription") }]}
      >
        <Input.TextArea
          rows={3}
          placeholder={t("activityForm.descriptionPlaceholder")}
        />
      </Form.Item>
      <Form.Item label={t("shared.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default TouristActivityForm;
