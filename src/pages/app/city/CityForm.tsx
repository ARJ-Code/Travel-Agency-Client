import { FC, useEffect, useState } from "react";
import { Form, Input, message } from "antd";
import { CityFormType } from "../../../types/services";
import UploadImage from "../../../common/UploadImage";
import { Image } from "../../../types/api";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

export interface CityFormData {
  name: string;
  country: string;
  image: Image;
}

export type CityFormProps = EntityFormProps<CityFormType, CityFormData>;

const CityForm: FC<CityFormProps> = ({ onOk, onCancel, values, open }) => {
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
      title={values ? "Edit city" : "New city"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create city"}
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the city");
          return;
        }
        return onOk({
          name: values.name,
          country: values.country,
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Havana" />
      </Form.Item>
      <Form.Item
        name="country"
        label="Country"
        rules={[{ required: true, message: "Introduce the country" }]}
      >
        <Input placeholder="Cuba" />
      </Form.Item>
      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default CityForm;
