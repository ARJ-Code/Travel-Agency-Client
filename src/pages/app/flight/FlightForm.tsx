import { FC, useEffect, useState } from "react";
import { Col, Form, Input, InputNumber, Row, message } from "antd";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { FlightFormType } from "../../../types/services";
import { city } from "../../../api/services";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

dayjs.extend(duration);

// catalog searched in the server while typing
const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "country"],
  label: (x) => `${x.name}, ${x.country}`,
});

export interface FlightFormData {
  company: string;
  duration: number;
  originId: string;
  destinationId: string;
}

export type FlightFormProps = EntityFormProps<FlightFormType, FlightFormData>;

const FlightForm: FC<FlightFormProps> = ({ onOk, onCancel, values, open }) => {
  const [form] = Form.useForm<FlightFormData>();
  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (values) form.setFieldsValue(values);
    const duration = dayjs.duration(values?.duration ?? 0);
    setHours(duration.hours());
    setMinutes(duration.minutes());
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? "Edit flight" : "New flight"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create flight"}
      onFinish={async (values) => {
        const duration = dayjs.duration({ hours, minutes });

        if (duration.asMilliseconds() === 0) {
          message.error("You must introduce a duration");
          return;
        }

        if (values.originId === values.destinationId) {
          message.error("Origin and destination must be different");
          return;
        }

        return onOk({
          company: values.company,
          originId: values.originId,
          destinationId: values.destinationId,
          duration: duration.asMilliseconds(),
        });
      }}
    >
      <Form.Item
        name="company"
        label="Company"
        rules={[{ required: true, message: "Introduce the company" }]}
      >
        <Input placeholder="Cubana de Aviación" />
      </Form.Item>
      <Form.Item name="duration" label="Duration" required>
        <Row gutter={8}>
          <Col>
            <InputNumber
              value={hours}
              min={0}
              max={23}
              placeholder="Hours"
              onChange={(v) => setHours(v ?? 0)}
            />{" "}
            Hours
          </Col>
          <Col>
            <InputNumber
              value={minutes}
              min={0}
              max={59}
              placeholder="Minutes"
              onChange={(v) => setMinutes(v ?? 0)}
            />{" "}
            Minutes
          </Col>
        </Row>
      </Form.Item>
      <Form.Item
        name="originId"
        label="Origin"
        rules={[{ required: true, message: "Select the origin" }]}
      >
        <RemoteSelect
          fetchOptions={cityOptions}
          allowClear
          placeholder="Search a city"
        />
      </Form.Item>
      <Form.Item
        name="destinationId"
        label="Destination"
        rules={[{ required: true, message: "Select the destination" }]}
      >
        <RemoteSelect
          fetchOptions={cityOptions}
          allowClear
          placeholder="Search a city"
        />
      </Form.Item>
    </FormModal>
  );
};

export default FlightForm;
