import { FC, useEffect, useState } from "react";
import { Form, Input, Select, message } from "antd";
import { HotelCategory, HotelFormType } from "../../../types/services";
import { touristPlace } from "../../../api/services";
import { Image } from "../../../types/api";
import UploadImage from "../../../common/UploadImage";
import { HotelCategoryComp } from "../../../common/service/HotelCategory";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { useTranslation } from "react-i18next";

// catalog searched in the server while typing
const placeOptions = odataOptions(touristPlace().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

export interface HotelFormData {
  name: string;
  category: number;
  touristPlaceId: string;
  image: Image;
}

export type HotelFormProps = EntityFormProps<HotelFormType, HotelFormData>;

const HotelForm: FC<HotelFormProps> = ({ onOk, onCancel, values, open }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<HotelFormData>();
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
      title={values ? t("hotelForm.edit") : t("hotelForm.new")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("shared.saveChanges") : t("hotelForm.create")}
      onFinish={async (values) => {
        if (!image) {
          message.error(t("hotelForm.uploadImage"));
          return;
        }
        return onOk({
          name: values.name,
          category: values.category,
          touristPlaceId: values.touristPlaceId,
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input placeholder="Hotel Nacional" />
      </Form.Item>
      <Form.Item
        name="category"
        label={t("hotelForm.category")}
        rules={[{ required: true, message: t("hotelForm.selectCategory") }]}
      >
        <Select
          allowClear
          options={[
            HotelCategory.OneStar,
            HotelCategory.TwoStars,
            HotelCategory.ThreeStars,
            HotelCategory.FourStars,
            HotelCategory.FiveStars,
          ].map((x) => ({
            value: x,
            label: <HotelCategoryComp x={x} />,
            key: x,
          }))}
          placeholder={t("hotelForm.stars")}
        />
      </Form.Item>
      <Form.Item
        name="touristPlaceId"
        label={t("hotelForm.place")}
        className="span-2"
        rules={[{ required: true, message: t("hotelForm.selectPlace") }]}
      >
        <RemoteSelect
          fetchOptions={placeOptions}
          allowClear
          placeholder={t("hotelForm.searchPlace")}
        />
      </Form.Item>
      <Form.Item label={t("shared.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default HotelForm;
