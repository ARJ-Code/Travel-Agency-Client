import { FC, useEffect, useState } from "react";
import { FlightFormType } from "../../../types/services";
import {
  Form,
  Input,
  Modal,
  Typography,
  message,
  Row,
  Col,
  InputNumber,
} from "antd";
import Title from "antd/es/typography/Title";
import { city } from "../../../api/services";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";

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

export interface FlightFormProps {
  onOk: (form: FlightFormType) => void;
  onCancel: () => void;
  values?: FlightFormData;
  open: boolean;
}

const FlightForm: FC<FlightFormProps> = ({ onOk, onCancel, values, open }) => {
  const [form] = Form.useForm<FlightFormData>();

  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(0);

  useEffect(() => {
    if (open) form.resetFields();
    if (values) {
      form.setFieldsValue({ ...values });
      const duration = dayjs.duration(values.duration);
      setHours(duration.hours());
      setMinutes(duration.minutes());
    } else {
      setHours(0);
      setMinutes(0);
    }
  }, [open, form, values]);

  return (
    <Modal
      open={open}
      title={
        <Typography>
          <Title level={3}>Flight</Title>
        </Typography>
      }
      onOk={form.submit}
      onCancel={onCancel}
    >
      <Form
        layout="vertical"
        style={{ marginTop: "20px" }}
        form={form}
        onFinish={(values: FlightFormData) => {
          const duration = dayjs.duration({ hours: hours, minutes: minutes });

          if (duration.asMilliseconds() === 0) {
            message.error("You must introduce a duration");
            return;
          }

          if (values.originId === values.destinationId) {
            message.error("Origin and destination must be different");
            return;
          }
          
          onOk({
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
          <Input placeholder="Introduce the company" />
        </Form.Item>

        <Form.Item name="duration" label="Duration">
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
            placeholder="Select the origin"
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
            placeholder="Select the destination"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default FlightForm;
