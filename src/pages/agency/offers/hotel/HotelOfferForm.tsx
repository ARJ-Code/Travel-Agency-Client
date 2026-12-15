import { FC, useState, useEffect } from "react";
import { DatePicker, Form, Input, InputNumber, message } from "antd";
import { Image } from "../../../../types/api";
import { FacilityType } from "../../../../types/services";
import { hotel } from "../../../../api/services";
import UploadImage from "../../../../common/UploadImage";
import dayjs from "dayjs";
import { HotelOfferFormType } from "../../../../types/offers";
import { facility } from "../../../../api/services";
import RemoteSelect from "../../../../common/RemoteSelect";
import { odataOptions } from "../../../../common/odataOptions";
import FormModal from "../../../../common/FormModal";
import { EntityFormProps } from "../../../../common/CrudPage";
import { dateFormat, disabledPast, endDateRule } from "../offerRules";

// catalogs searched in the server while typing
const hotelOptions = odataOptions(hotel().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const hotelFacilityOptions = odataOptions(facility().get, {
  select: ["id", "name"],
  label: (x) => x.name,
  filter: { type: FacilityType[FacilityType.Hotel] },
});

export interface HotelOfferFormData {
  name: string;
  description: string;
  availability: number;
  startDate: dayjs.Dayjs;
  endDate: dayjs.Dayjs;
  image: Image;
  hotelId: string;
  price: number;
  facilities: string[];
}

export type HotelFormProps = EntityFormProps<
  HotelOfferFormType,
  HotelOfferFormData
>;

const HotelOfferForm: FC<HotelFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const [form] = Form.useForm<HotelOfferFormData>();
  const [image, setImage] = useState<Image>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(values ?? { price: 0.01, availability: 1 });
    setImage(values?.image);
  }, [open, form, values]);

  const disableEndDate = (current: dayjs.Dayjs) => {
    const startDate = form.getFieldValue("startDate");
    return current && current < startDate;
  };

  return (
    <FormModal
      open={open}
      title={values ? "Edit hotel offer" : "New hotel offer"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create hotel offer"}
      size="lg"
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the offer");
          return;
        }
        return onOk({
          name: values.name,
          hotelId: values.hotelId,
          price: values.price,
          availability: values.availability,
          startDate: values.startDate.toISOString(),
          endDate: values.endDate.toISOString(),
          description: values.description,
          imageId: image.id,
          facilities: values.facilities ?? [],
        });
      }}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Weekend in Varadero" />
      </Form.Item>

      <Form.Item
        name="hotelId"
        label="Hotel"
        rules={[{ required: true, message: "Select the hotel" }]}
      >
        <RemoteSelect
          fetchOptions={hotelOptions}
          allowClear
          placeholder="Search a hotel"
        />
      </Form.Item>

      <Form.Item
        name="price"
        label="Price"
        rules={[{ required: true, message: "Introduce the price" }]}
      >
        <InputNumber<string>
          min="0.01"
          step="0.01"
          stringMode
          precision={2}
          placeholder="120.00"
        />
      </Form.Item>

      <Form.Item
        name="availability"
        label="Availability"
        rules={[{ required: true, message: "Introduce the availability" }]}
      >
        <InputNumber
          placeholder="Places, 1 to 999"
          min={1}
          max={999}
        />
      </Form.Item>

      <Form.Item
        name="startDate"
        label="Start date"
        rules={[{ required: true, message: "Select the start date" }]}
      >
        <DatePicker
          showTime
          disabledDate={disabledPast}
          allowClear={false}
          format={dateFormat}
        />
      </Form.Item>

      <Form.Item
        name="endDate"
        label="End date"
        dependencies={["startDate"]}
        rules={[
          { required: true, message: "Select the end date" },
          endDateRule,
        ]}
      >
        <DatePicker
          showTime
          disabledDate={disableEndDate}
          allowClear={false}
          format={dateFormat}
        />
      </Form.Item>

      <Form.Item
        name="description"
        label="Description"
        className="span-2"
        rules={[{ required: true, message: "Introduce the description" }]}
      >
        <Input.TextArea
          rows={3}
          placeholder="What the offer includes, the rooms, the meals..."
        />
      </Form.Item>

      <Form.Item name="facilities" label="Facilities" className="span-2">
        <RemoteSelect
          fetchOptions={hotelFacilityOptions}
          mode="multiple"
          allowClear
          placeholder="Pool, Wi-Fi..."
        />
      </Form.Item>

      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default HotelOfferForm;
