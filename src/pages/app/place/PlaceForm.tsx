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

// catalog searched in the server while typing
const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "country"],
  label: (x) => `${x.name}, ${x.country}`,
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
      title={values ? "Edit place" : "New place"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create place"}
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the place");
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
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="El Capitolio" />
      </Form.Item>
      <Form.Item
        name="cityId"
        label="City"
        rules={[{ required: true, message: "Select the city" }]}
      >
        <RemoteSelect
          fetchOptions={cityOptions}
          allowClear
          placeholder="Search a city"
        />
      </Form.Item>
      <Form.Item
        name="address"
        label="Address"
        className="span-2"
        rules={[{ required: true, message: "Introduce the address" }]}
      >
        <Input placeholder="Paseo del Prado, between San José and Dragones" />
      </Form.Item>
      <Form.Item
        name="description"
        label="Description"
        className="span-2"
        rules={[{ required: true, message: "Introduce the description" }]}
      >
        <Input.TextArea
          rows={3}
          placeholder="What makes the place worth a visit"
        />
      </Form.Item>
      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default PlaceForm;
