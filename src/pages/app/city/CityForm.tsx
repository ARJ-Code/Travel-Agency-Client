import { FC, useEffect, useState } from "react";
import { Form, Input, message } from "antd";
import { CityFormType } from "../../../types/services";
import UploadImage from "../../../common/UploadImage";
import { Image } from "../../../types/api";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { useTranslation } from "react-i18next";
import CountrySelect from "../../../common/CountrySelect";

export interface CityFormData {
  name: string;
  countryCode: string;
  image: Image;
}

export type CityFormProps = EntityFormProps<CityFormType, CityFormData>;

const CityForm: FC<CityFormProps> = ({ onOk, onCancel, values, open }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<CityFormData>();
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
      title={values ? t("cityForm.edit") : t("cityForm.new")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("shared.saveChanges") : t("cityForm.create")}
      onFinish={async (values) => {
        if (!image) {
          message.error(t("cityForm.uploadImage"));
          return;
        }
        return onOk({
          name: values.name,
          countryCode: values.countryCode,
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input placeholder={t("cityForm.namePlaceholder")} />
      </Form.Item>
      <Form.Item
        name="countryCode"
        label={t("cityForm.country")}
        rules={[{ required: true, message: t("cityForm.introduceCountry") }]}
      >
        <CountrySelect placeholder={t("cityForm.countryPlaceholder")} />
      </Form.Item>
      <Form.Item label={t("shared.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default CityForm;
