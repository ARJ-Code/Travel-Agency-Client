import { FC, useState, useEffect } from "react";
import { DatePicker, Form, Input, InputNumber, message } from "antd";
import dayjs from "dayjs";
import { FacilityType } from "../../../../types/services";
import { FlightOfferFormType } from "../../../../types/offers";
import { flight } from "../../../../api/services";
import { Image } from "../../../../types/api";
import UploadImage from "../../../../common/UploadImage";
import { facility } from "../../../../api/services";
import RemoteSelect from "../../../../common/RemoteSelect";
import { odataOptions } from "../../../../common/odataOptions";
import { flightLabel } from "../../../../common/format";
import FormModal from "../../../../common/FormModal";
import { EntityFormProps } from "../../../../common/CrudPage";
import { dateFormat, disabledPast, endDateRule } from "../offerRules";

export interface FlightOfferFormData {
  name: string;
  flightId: string;
  availability: number;
  description: string;
  price: number;
  startDate: dayjs.Dayjs;
  endDate: dayjs.Dayjs;
  facilities: string[];
  image: Image;
}

export type FlightOfferFormProps = EntityFormProps<
  FlightOfferFormType,
  FlightOfferFormData
>;

// catalogs searched in the server while typing
const flightOptions = odataOptions(flight().get, {
  select: ["id", "company"],
  expand: {
    origin: { select: ["name"] },
    destination: { select: ["name"] },
  },
  label: flightLabel,
  searchField: "company",
});

const flightFacilityOptions = odataOptions(facility().get, {
  select: ["id", "name"],
  label: (x) => x.name,
  filter: { type: FacilityType[FacilityType.Flight] },
});

const FlightOfferForm: FC<FlightOfferFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const [form] = Form.useForm<FlightOfferFormData>();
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
      title={values ? "Edit flight offer" : "New flight offer"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create flight offer"}
      size="lg"
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the offer");
          return;
        }
        return onOk({
          name: values.name,
          flightId: values.flightId,
          availability: values.availability,
          description: values.description,
          price: values.price,
          startDate: values.startDate.toISOString(),
          endDate: values.endDate.toISOString(),
          facilities: values.facilities ?? [],
          imageId: image.id,
        });
      }}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Havana to Madrid, economy" />
      </Form.Item>

      <Form.Item
        name="flightId"
        label="Flight"
        rules={[{ required: true, message: "Select the flight" }]}
      >
        <RemoteSelect
          fetchOptions={flightOptions}
          allowClear
          placeholder="Search by company"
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
          placeholder="350.00"
        />
      </Form.Item>

      <Form.Item
        name="availability"
        label="Availability"
        rules={[{ required: true, message: "Introduce the availability" }]}
      >
        <InputNumber
          placeholder="Seats, 1 to 999"
          min={1}
          max={999}
        />
      </Form.Item>

      <Form.Item
        name="startDate"
        label="Start date"
        rules={[{ required: true, message: "Introduce the start date" }]}
      >
        <DatePicker
          showTime
          placeholder="Departure"
          format={dateFormat}
          disabledDate={disabledPast}
        />
      </Form.Item>

      <Form.Item
        name="endDate"
        label="End date"
        dependencies={["startDate"]}
        rules={[
          { required: true, message: "Introduce the end date" },
          endDateRule,
        ]}
      >
        <DatePicker
          showTime
          placeholder="Arrival"
          format={dateFormat}
          disabledDate={disableEndDate}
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
          placeholder="Luggage, meals, seat class..."
        />
      </Form.Item>

      <Form.Item name="facilities" label="Facilities" className="span-2">
        <RemoteSelect
          fetchOptions={flightFacilityOptions}
          mode="multiple"
          allowClear
          placeholder="Wi-Fi, extra legroom..."
        />
      </Form.Item>

      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default FlightOfferForm;
