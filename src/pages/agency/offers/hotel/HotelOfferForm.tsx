import { FC, useState, useEffect } from "react";
import { Form, Input, InputNumber, message } from "antd";
import { useTranslation } from "react-i18next";
import { Image } from "../../../../types/api";
import { FacilityType } from "../../../../types/services";
import { hotel } from "../../../../api/services";
import UploadImage from "../../../../common/UploadImage";
import { HotelOfferFormType } from "../../../../types/offers";
import { facility } from "../../../../api/services";
import RemoteSelect from "../../../../common/RemoteSelect";
import { odataOptions } from "../../../../common/odataOptions";
import FormModal from "../../../../common/FormModal";
import { EntityFormProps } from "../../../../common/CrudPage";
import OfferDates from "../OfferDates";
import { OfferDatesData, offerDatesRequest } from "../offerRules";

// catalogs searched in the server while typing
const hotelOptions = odataOptions(hotel().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const hotelFacilityOptions = odataOptions(facility().get, {
  select: ["id", "name"],
  label: (x) => x.name,
  filter: { type: FacilityType[FacilityType.Hotel] },
});

export interface HotelOfferFormData extends OfferDatesData {
  name: string;
  description: string;
  availability: number;
  image: Image;
  hotelId: string;
  price: number;
  facilities: string[];
}

export type HotelFormProps = EntityFormProps<
  HotelOfferFormType,
  HotelOfferFormData
>;

const HotelOfferForm: FC<HotelFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const { t } = useTranslation("agency");
  const [form] = Form.useForm<HotelOfferFormData>();
  const [image, setImage] = useState<Image>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(values ?? { price: 0.01, availability: 1 });
    setImage(values?.image);
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? t("hotelOfferForm.editTitle") : t("hotelOfferForm.newTitle")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("form.saveChanges") : t("hotelOfferForm.create")}
      size="lg"
      onFinish={async (values) => {
        if (!image) {
          message.error(t("offerForm.imageRequired"));
          return;
        }
        return onOk({
          name: values.name,
          hotelId: values.hotelId,
          price: values.price,
          availability: values.availability,
          ...offerDatesRequest(values),
          description: values.description,
          imageId: image.id,
          facilities: values.facilities ?? [],
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("offerForm.name")}
        rules={[{ required: true, message: t("offerForm.nameRequired") }]}
      >
        <Input placeholder={t("hotelOfferForm.namePlaceholder")} />
      </Form.Item>

      <Form.Item
        name="hotelId"
        label={t("hotelOfferForm.hotel")}
        rules={[{ required: true, message: t("hotelOfferForm.hotelRequired") }]}
      >
        <RemoteSelect
          fetchOptions={hotelOptions}
          allowClear
          placeholder={t("hotelOfferForm.hotelPlaceholder")}
        />
      </Form.Item>

      <Form.Item
        name="price"
        label={t("offerForm.price")}
        rules={[{ required: true, message: t("offerForm.priceRequired") }]}
      >
        <InputNumber<string>
          min="0.01"
          step="0.01"
          stringMode
          precision={2}
          placeholder="120.00"
        />
      </Form.Item>

      <Form.Item
        name="availability"
        label={t("offerForm.availability")}
        rules={[{ required: true, message: t("offerForm.availabilityRequired") }]}
      >
        <InputNumber
          placeholder={t("hotelOfferForm.availabilityPlaceholder")}
          min={1}
          max={999}
        />
      </Form.Item>

      <OfferDates />

      <Form.Item
        name="description"
        label={t("offerForm.description")}
        className="span-2"
        rules={[{ required: true, message: t("offerForm.descriptionRequired") }]}
      >
        <Input.TextArea
          rows={3}
          placeholder={t("hotelOfferForm.descriptionPlaceholder")}
        />
      </Form.Item>

      <Form.Item name="facilities" label={t("offerForm.facilities")} className="span-2">
        <RemoteSelect
          fetchOptions={hotelFacilityOptions}
          mode="multiple"
          allowClear
          placeholder={t("hotelOfferForm.facilitiesPlaceholder")}
        />
      </Form.Item>

      <Form.Item label={t("offerForm.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default HotelOfferForm;
