import { FC, useEffect, useState } from "react";
import { HotelCategory, HotelFormType } from "../../../types/services";
import { Form, Input, Modal, Typography, message, Select } from "antd";
import Title from "antd/es/typography/Title";
import { touristPlace } from "../../../api/services";
import { Image } from "../../../types/api";
import UploadImage from "../../../common/UploadImage";
import { HotelCategoryComp } from "../../../common/service/HotelCategory";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";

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

export interface HotelFormProps {
  onOk: (form: HotelFormType) => void;
  onCancel: () => void;
  values?: HotelFormData;
  open: boolean;
}

const HotelForm: FC<HotelFormProps> = ({ onOk, onCancel, values, open }) => {
  const [form] = Form.useForm<HotelFormData>();

  useEffect(() => {
    if (open) form.resetFields();
    if (values) {
      form.setFieldsValue({ ...values });
      setImage(values.image);
    } else {
      setImage(undefined);
    }
  }, [open, form, values]);
  const [image, setImage] = useState<Image>();

  return (
    <Modal
      open={open}
      title={
        <Typography>
          <Title level={3}>Hotel</Title>
        </Typography>
      }
      onOk={form.submit}
      onCancel={onCancel}
    >
      <Form
        layout="vertical"
        style={{ marginTop: "20px" }}
        form={form}
        onFinish={(values: HotelFormData) => {
          if (image)
            onOk({
              name: values.name,
              category: values.category,
              touristPlaceId: values.touristPlaceId,
              imageId: image.id,
            });
          else {
            message.error("You must upload an image");
          }
        }}
      >
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: "Introduce the name" }]}
        >
          <Input placeholder="Introduce the name" />
        </Form.Item>

        <Form.Item
          name="category"
          label="Category"
          rules={[{ required: true, message: "Select the category" }]}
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
            placeholder="Select the category"
          />
        </Form.Item>

        <Form.Item
          name="touristPlaceId"
          label="Place"
          rules={[{ required: true, message: "Select the place" }]}
        >
          <RemoteSelect
            fetchOptions={placeOptions}
            allowClear
            placeholder="Select the place"
          />
        </Form.Item>
        <UploadImage setImage={setImage} image={image} />
      </Form>
    </Modal>
  );
};

export default HotelForm;
