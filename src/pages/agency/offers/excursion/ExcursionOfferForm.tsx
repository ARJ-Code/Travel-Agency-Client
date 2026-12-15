import { FC, useState, useEffect } from "react";
import { DatePicker, Form, Input, InputNumber, message } from "antd";
import dayjs from "dayjs";
import { FacilityType } from "../../../../types/services";
import { excursion } from "../../../../api/services";
import { Image } from "../../../../types/api";
import UploadImage from "../../../../common/UploadImage";
import { ExcursionOfferFormType } from "../../../../types/offers";
import { facility } from "../../../../api/services";
import RemoteSelect from "../../../../common/RemoteSelect";
import { odataOptions } from "../../../../common/odataOptions";
import FormModal from "../../../../common/FormModal";
import { EntityFormProps } from "../../../../common/CrudPage";
import { dateFormat, disabledPast, endDateRule } from "../offerRules";

// catalogs searched in the server while typing
const excursionOptions = odataOptions(excursion().get, {
  select: ["id", "name"],
  label: (x) => x.name,
});

const excursionFacilityOptions = odataOptions(facility().get, {
  select: ["id", "name"],
  label: (x) => x.name,
  filter: { type: FacilityType[FacilityType.Excursion] },
});

export interface ExcursionOfferFormData {
  name: string;
  excursionId: string;
  availability: number;
  description: string;
  price: number;
  startDate: dayjs.Dayjs;
  endDate: dayjs.Dayjs;
  facilities: string[];
  image: Image;
}

export type ExcursionOfferFormProps = EntityFormProps<
  ExcursionOfferFormType,
  ExcursionOfferFormData
>;

const ExcursionOfferForm: FC<ExcursionOfferFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const [form] = Form.useForm<ExcursionOfferFormData>();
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
      title={values ? "Edit excursion offer" : "New excursion offer"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create excursion offer"}
      size="lg"
      onFinish={async (values) => {
        if (!image) {
          message.error("Upload an image of the offer");
          return;
        }
        return onOk({
          name: values.name,
          excursionId: values.excursionId,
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
        <Input placeholder="Viñales day trip" />
      </Form.Item>

      <Form.Item
        name="excursionId"
        label="Excursion"
        rules={[{ required: true, message: "Select the excursion" }]}
      >
        <RemoteSelect
          fetchOptions={excursionOptions}
          allowClear
          placeholder="Search an excursion"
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
          placeholder="80.00"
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
        rules={[{ required: true, message: "Introduce the start date" }]}
      >
        <DatePicker
          showTime
          placeholder="When it starts"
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
          placeholder="When it ends"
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
          placeholder="The itinerary, the guide, what to bring..."
        />
      </Form.Item>

      <Form.Item name="facilities" label="Facilities" className="span-2">
        <RemoteSelect
          fetchOptions={excursionFacilityOptions}
          mode="multiple"
          allowClear
          placeholder="Transport, lunch..."
        />
      </Form.Item>

      <Form.Item label="Image" required className="span-2">
        <UploadImage setImage={setImage} image={image} />
      </Form.Item>
    </FormModal>
  );
};

export default ExcursionOfferForm;
