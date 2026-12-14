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
      title={values ? "Edit excursion" : "New excursion"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create excursion"}
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the excursion");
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
        label="Name"
        className="span-2"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Old Havana tour" />
      </Form.Item>
      <Form.Item
        name="places"
        label="Places"
        className="span-2"
        rules={[{ required: true, message: "Select the places" }]}
      >
        <RemoteSelect
          fetchOptions={placeOptions}
          mode="multiple"
          allowClear
          placeholder="Search places by name"
        />
      </Form.Item>
      <Form.Item
        name="activities"
        label="Activities"
        className="span-2"
        rules={[{ required: true, message: "Select the activities" }]}
      >
        <RemoteSelect
          fetchOptions={activityOptions}
          mode="multiple"
          allowClear
          placeholder="Search activities by name"
        />
      </Form.Item>
      <Form.Item name="hotels" label="Hotels" className="span-2">
        <RemoteSelect
          fetchOptions={hotelOptions}
          mode="multiple"
          allowClear
          placeholder="Optional, search hotels by name"
        />
      </Form.Item>
      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default ExcursionForm;
