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
      title={values ? "Edit hotel" : "New hotel"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create hotel"}
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the hotel");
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
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Hotel Nacional" />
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
          placeholder="Stars"
        />
      </Form.Item>
      <Form.Item
        name="touristPlaceId"
        label="Place"
        className="span-2"
        rules={[{ required: true, message: "Select the place" }]}
      >
        <RemoteSelect
          fetchOptions={placeOptions}
          allowClear
          placeholder="Search a place by name"
        />
      </Form.Item>
      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default HotelForm;
