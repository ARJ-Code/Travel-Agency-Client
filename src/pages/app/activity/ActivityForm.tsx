import { FC, useEffect, useState } from "react";
import { Form, Input, message } from "antd";
import { TouristActivityFormType } from "../../../types/services";
import { Image } from "../../../types/api";
import UploadImage from "../../../common/UploadImage";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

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
      title={values ? "Edit tourist activity" : "New tourist activity"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create tourist activity"}
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the activity");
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
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Snorkeling" />
      </Form.Item>
      <Form.Item
        name="description"
        label="Description"
        className="span-2"
        rules={[{ required: true, message: "Introduce the description" }]}
      >
        <Input.TextArea
          rows={3}
          placeholder="What the activity is about, its duration, what to bring..."
        />
      </Form.Item>
      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default TouristActivityForm;
