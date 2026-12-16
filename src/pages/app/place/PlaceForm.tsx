import { FC, useEffect, useState } from "react";
import { Form, Input, message } from "antd";
import { TouristPlaceFormType } from "../../../types/services";
import UploadImage from "../../../common/UploadImage";
import { Image } from "../../../types/api";
import { city } from "../../../api/services";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { useTranslation } from "react-i18next";
import { countryName } from "../../../common/countries";

// catalog searched in the server while typing
const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "countryCode"],
  label: (x) => `${x.name}, ${countryName(x.countryCode)}`,
});

export interface PlaceFormData {
  name: string;
  description: string;
  address: string;
  cityId: string;
  image: Image;
}

export type PlaceFormProps = EntityFormProps<
  TouristPlaceFormType,
  PlaceFormData
>;

const PlaceForm: FC<PlaceFormProps> = ({ onOk, onCancel, values, open }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<PlaceFormData>();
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
      title={values ? t("placeForm.edit") : t("placeForm.new")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("shared.saveChanges") : t("placeForm.create")}
      onFinish={async (values) => {
        if (!image) {
          message.error(t("placeForm.uploadImage"));
          return;
        }
        return onOk({
          name: values.name,
          description: values.description,
          address: values.address,
          cityId: values.cityId,
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input placeholder="El Capitolio" />
      </Form.Item>
      <Form.Item
        name="cityId"
        label={t("placeForm.city")}
        rules={[{ required: true, message: t("placeForm.selectCity") }]}
      >
        <RemoteSelect
          fetchOptions={cityOptions}
          allowClear
          placeholder={t("shared.searchCity")}
        />
      </Form.Item>
      <Form.Item
        name="address"
        label={t("shared.address")}
        className="span-2"
        rules={[{ required: true, message: t("shared.introduceAddress") }]}
      >
        <Input placeholder={t("placeForm.addressPlaceholder")} />
      </Form.Item>
      <Form.Item
        name="description"
        label={t("shared.description")}
        className="span-2"
        rules={[{ required: true, message: t("shared.introduceDescription") }]}
      >
        <Input.TextArea
          rows={3}
          placeholder={t("placeForm.descriptionPlaceholder")}
        />
      </Form.Item>
      <Form.Item label={t("shared.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default PlaceForm;
