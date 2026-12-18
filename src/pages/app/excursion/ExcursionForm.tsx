import { FC, useEffect, useState } from "react";
import { Form, Input, message } from "antd";
import { ExcursionFormType } from "../../../types/services";
import { hotel, touristActivity, touristPlace } from "../../../api/services";
import { Image } from "../../../types/api";
import UploadImage from "../../../common/UploadImage";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { useTranslation } from "react-i18next";

// catalogs searched in the server while typing
const placeOptions = odataOptions(touristPlace().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const activityOptions = odataOptions(touristActivity().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const hotelOptions = odataOptions(hotel().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

export interface ExcursionFormData {
  name: string;
  places: string[];
  activities: string[];
  hotels: string[];
  image: Image;
}

export type ExcursionFormProps = EntityFormProps<
  ExcursionFormType,
  ExcursionFormData
>;

const ExcursionForm: FC<ExcursionFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<ExcursionFormData>();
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
      title={values ? t("excursionForm.edit") : t("excursionForm.new")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("shared.saveChanges") : t("excursionForm.create")}
      onFinish={async (values) => {
        if (!image) {
          message.error(t("excursionForm.uploadImage"));
          return;
        }
        return onOk({
          name: values.name,
          places: values.places,
          activities: values.activities,
          hotels: values.hotels ?? [],
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        className="span-2"
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input placeholder={t("excursionForm.namePlaceholder")} />
      </Form.Item>
      <Form.Item
        name="places"
        label={t("excursionForm.places")}
        className="span-2"
        rules={[{ required: true, message: t("excursionForm.selectPlaces") }]}
      >
        <RemoteSelect
          fetchOptions={placeOptions}
          mode="multiple"
          allowClear
          placeholder={t("excursionForm.searchPlaces")}
        />
      </Form.Item>
      <Form.Item
        name="activities"
        label={t("excursionForm.activities")}
        className="span-2"
        rules={[{ required: true, message: t("excursionForm.selectActivities") }]}
      >
        <RemoteSelect
          fetchOptions={activityOptions}
          mode="multiple"
          allowClear
          placeholder={t("excursionForm.searchActivities")}
        />
      </Form.Item>
      <Form.Item name="hotels" label={t("excursionForm.hotels")} className="span-2">
        <RemoteSelect
          fetchOptions={hotelOptions}
          mode="multiple"
          allowClear
          placeholder={t("excursionForm.searchHotels")}
        />
      </Form.Item>
      <Form.Item label={t("shared.image")} required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default ExcursionForm;
