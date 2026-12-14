import { FC, useEffect, useState } from "react";
import { ExcursionFormType } from "../../../types/services";
import { Form, Input, Modal, Typography, message } from "antd";
import Title from "antd/es/typography/Title";
import { hotel, touristActivity, touristPlace } from "../../../api/services";
import { Image } from "../../../types/api";
import UploadImage from "../../../common/UploadImage";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";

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
export interface ExcursionFormProps {
  onOk: (form: ExcursionFormType) => void;
  onCancel: () => void;
  values?: ExcursionFormData;
  open: boolean;
}

const ExcursionForm: FC<ExcursionFormProps> = ({
  onCancel,
  values,
  open,
  onOk,
}) => {
  const [form] = Form.useForm<ExcursionFormData>();

  const [image, setImage] = useState<Image>();

  useEffect(() => {
    if (open) form.resetFields();
    if (values) {
      form.setFieldsValue({ ...values });
      setImage(values.image);
    } else setImage(undefined);
  }, [open, form, values]);

  return (
    <Modal
      open={open}
      title={
        <Typography>
          <Title level={3}>Excursion</Title>
        </Typography>
      }
      onOk={form.submit}
      onCancel={onCancel}
    >
      <Form
        layout="vertical"
        style={{ marginTop: "20px" }}
        form={form}
        onFinish={(values: ExcursionFormData) => {
          if (image) {
            onOk({
              name: values.name,
              places: values.places,
              activities: values.activities,
              hotels: values.hotels ?? [],
              imageId: image?.id,
            });
          } else message.error("You must upload an image");
        }}
      >
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: "Introduce the name" }]}
        >
          <Input placeholder="Introduce the name" />
        </Form.Item>

        <Form.Item label="Hotels" name="hotels">
          <RemoteSelect
            fetchOptions={hotelOptions}
            mode="multiple"
            allowClear
            placeholder="Select the hotels"
          />
        </Form.Item>

        <Form.Item
          name="places"
          label="Places"
          rules={[{ required: true, message: "Select the places" }]}
        >
          <RemoteSelect
            fetchOptions={placeOptions}
            mode="multiple"
            allowClear
            placeholder="Select the places"
          />
        </Form.Item>

        <Form.Item
          name="activities"
          label="Activities"
          rules={[{ required: true, message: "Select the activities" }]}
        >
          <RemoteSelect
            fetchOptions={activityOptions}
            mode="multiple"
            allowClear
            placeholder="Select the activities"
          />
        </Form.Item>
        <UploadImage image={image} setImage={setImage} />
      </Form>
    </Modal>
  );
};

export default ExcursionForm;
