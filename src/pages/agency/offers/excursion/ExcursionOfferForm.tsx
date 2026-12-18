import { FC, useState, useEffect } from "react";
import { Form, Input, InputNumber, message } from "antd";
import { useTranslation } from "react-i18next";
import { FacilityType } from "../../../../types/services";
import { excursion } from "../../../../api/services";
import { Image } from "../../../../types/api";
import UploadImage from "../../../../common/UploadImage";
import { ExcursionOfferFormType } from "../../../../types/offers";
import { facility } from "../../../../api/services";
import RemoteSelect from "../../../../common/RemoteSelect";
import { odataOptions } from "../../../../common/odataOptions";
import FormModal from "../../../../common/FormModal";
import { EntityFormProps } from "../../../../common/CrudPage";
import OfferDates from "../OfferDates";
import { OfferDatesData, offerDatesRequest } from "../offerRules";

// catalogs searched in the server while typing
const excursionOptions = odataOptions(excursion().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const excursionFacilityOptions = odataOptions(facility().get, {
  select: ["id", "name"],
  label: (x) => x.name,
  filter: { type: FacilityType[FacilityType.Excursion] },
});

export interface ExcursionOfferFormData extends OfferDatesData {
  name: string;
  excursionId: string;
  availability: number;
  description: string;
  price: number;
  facilities: string[];
  image: Image;
}

export type ExcursionOfferFormProps = EntityFormProps<
  ExcursionOfferFormType,
  ExcursionOfferFormData
>;

const ExcursionOfferForm: FC<ExcursionOfferFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const { t } = useTranslation("agency");
  const [form] = Form.useForm<ExcursionOfferFormData>();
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
      title={values ? t("excursionOfferForm.editTitle") : t("excursionOfferForm.newTitle")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("form.saveChanges") : t("excursionOfferForm.create")}
      size="lg"
      onFinish={async (values) => {
        if (!image) {
          message.error(t("offerForm.imageRequired"));
          return;
        }
        return onOk({
          name: values.name,
          excursionId: values.excursionId,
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
        <Input placeholder={t("excursionOfferForm.namePlaceholder")} />
      </Form.Item>

      <Form.Item
        name="excursionId"
        label={t("excursionOfferForm.excursion")}
        rules={[{ required: true, message: t("excursionOfferForm.excursionRequired") }]}
      >
        <RemoteSelect
          fetchOptions={excursionOptions}
          allowClear
          placeholder={t("excursionOfferForm.excursionPlaceholder")}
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
          placeholder="80.00"
        />
      </Form.Item>

      <Form.Item
        name="availability"
        label={t("offerForm.availability")}
        rules={[{ required: true, message: t("offerForm.availabilityRequired") }]}
      >
        <InputNumber
          placeholder={t("excursionOfferForm.availabilityPlaceholder")}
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
          placeholder={t("excursionOfferForm.descriptionPlaceholder")}
        />
      </Form.Item>

      <Form.Item name="facilities" label={t("offerForm.facilities")} className="span-2">
        <RemoteSelect
          fetchOptions={excursionFacilityOptions}
          mode="multiple"
          allowClear
          placeholder={t("excursionOfferForm.facilitiesPlaceholder")}
        />
      </Form.Item>

      <Form.Item label={t("offerForm.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default ExcursionOfferForm;
