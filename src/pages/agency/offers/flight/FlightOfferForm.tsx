import { FC, useState, useEffect } from "react";
import { Form, Input, InputNumber, message } from "antd";
import { useTranslation } from "react-i18next";
import { FacilityType } from "../../../../types/services";
import { FlightOfferFormType } from "../../../../types/offers";
import { flight } from "../../../../api/services";
import { Image } from "../../../../types/api";
import UploadImage from "../../../../common/UploadImage";
import { facility } from "../../../../api/services";
import RemoteSelect from "../../../../common/RemoteSelect";
import { odataOptions } from "../../../../common/odataOptions";
import { flightLabel } from "../../../../common/format";
import FormModal from "../../../../common/FormModal";
import { EntityFormProps } from "../../../../common/CrudPage";
import OfferDates from "../OfferDates";
import { OfferDatesData, offerDatesRequest } from "../offerRules";

export interface FlightOfferFormData extends OfferDatesData {
  name: string;
  flightId: string;
  availability: number;
  description: string;
  price: number;
  facilities: string[];
  image: Image;
}

export type FlightOfferFormProps = EntityFormProps<
  FlightOfferFormType,
  FlightOfferFormData
>;

// catalogs searched in the server while typing
const flightOptions = odataOptions(flight().get, {
  select: ["id", "company"],
  expand: {
    origin: { select: ["name"] },
    destination: { select: ["name"] },
  },
  label: flightLabel,
  searchField: "company",
});

const flightFacilityOptions = odataOptions(facility().get, {
  select: ["id", "name"],
  label: (x) => x.name,
  filter: { type: FacilityType[FacilityType.Flight] },
});

const FlightOfferForm: FC<FlightOfferFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const { t } = useTranslation("agency");
  const [form] = Form.useForm<FlightOfferFormData>();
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
      title={values ? t("flightOfferForm.editTitle") : t("flightOfferForm.newTitle")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("form.saveChanges") : t("flightOfferForm.create")}
      size="lg"
      onFinish={async (values) => {
        if (!image) {
          message.error(t("offerForm.imageRequired"));
          return;
        }
        return onOk({
          name: values.name,
          flightId: values.flightId,
          availability: values.availability,
          description: values.description,
          price: values.price,
          ...offerDatesRequest(values),
          facilities: values.facilities ?? [],
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("offerForm.name")}
        rules={[{ required: true, message: t("offerForm.nameRequired") }]}
      >
        <Input placeholder={t("flightOfferForm.namePlaceholder")} />
      </Form.Item>

      <Form.Item
        name="flightId"
        label={t("flightOfferForm.flight")}
        rules={[{ required: true, message: t("flightOfferForm.flightRequired") }]}
      >
        <RemoteSelect
          fetchOptions={flightOptions}
          allowClear
          placeholder={t("flightOfferForm.flightPlaceholder")}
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
          placeholder="350.00"
        />
      </Form.Item>

      <Form.Item
        name="availability"
        label={t("offerForm.availability")}
        rules={[{ required: true, message: t("offerForm.availabilityRequired") }]}
      >
        <InputNumber
          placeholder={t("flightOfferForm.availabilityPlaceholder")}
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
          placeholder={t("flightOfferForm.descriptionPlaceholder")}
        />
      </Form.Item>

      <Form.Item name="facilities" label={t("offerForm.facilities")} className="span-2">
        <RemoteSelect
          fetchOptions={flightFacilityOptions}
          mode="multiple"
          allowClear
          placeholder={t("flightOfferForm.facilitiesPlaceholder")}
        />
      </Form.Item>

      <Form.Item label={t("offerForm.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default FlightOfferForm;
