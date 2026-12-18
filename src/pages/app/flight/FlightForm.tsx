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
import { useTranslation } from "react-i18next";
import { countryName } from "../../../common/countries";

dayjs.extend(duration);

// catalog searched in the server while typing
const cityOptions = odataOptions(city().get, {
  select: ["id", "name", "countryCode"],
  label: (x) => `${x.name}, ${countryName(x.countryCode)}`,
});

export interface FlightFormData {
  company: string;
  duration: number;
  originId: string;
  destinationId: string;
}

export type FlightFormProps = EntityFormProps<FlightFormType, FlightFormData>;

const FlightForm: FC<FlightFormProps> = ({ onOk, onCancel, values, open }) => {
  const { t } = useTranslation("app");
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
      title={values ? t("flightForm.edit") : t("flightForm.new")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("shared.saveChanges") : t("flightForm.create")}
      onFinish={async (values) => {
        const duration = dayjs.duration({ hours, minutes });

        if (duration.asMilliseconds() === 0) {
          message.error(t("flightForm.introduceDuration"));
          return;
        }

        if (values.originId === values.destinationId) {
          message.error(t("flightForm.sameCity"));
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
        label={t("flightForm.company")}
        rules={[{ required: true, message: t("flightForm.introduceCompany") }]}
      >
        <Input placeholder="Cubana de Aviación" />
      </Form.Item>
      <Form.Item name="duration" label={t("flightForm.duration")} required>
        <Row gutter={8}>
          <Col>
            <InputNumber
              value={hours}
              min={0}
              max={23}
              placeholder={t("flightForm.hours")}
              onChange={(v) => setHours(v ?? 0)}
            />{" "}
            {t("flightForm.hours")}
          </Col>
          <Col>
            <InputNumber
              value={minutes}
              min={0}
              max={59}
              placeholder={t("flightForm.minutes")}
              onChange={(v) => setMinutes(v ?? 0)}
            />{" "}
            {t("flightForm.minutes")}
          </Col>
        </Row>
      </Form.Item>
      <Form.Item
        name="originId"
        label={t("flightForm.origin")}
        rules={[{ required: true, message: t("flightForm.selectOrigin") }]}
      >
        <RemoteSelect
          fetchOptions={cityOptions}
          allowClear
          placeholder={t("shared.searchCity")}
        />
      </Form.Item>
      <Form.Item
        name="destinationId"
        label={t("flightForm.destination")}
        rules={[{ required: true, message: t("flightForm.selectDestination") }]}
      >
        <RemoteSelect
          fetchOptions={cityOptions}
          allowClear
          placeholder={t("shared.searchCity")}
        />
      </Form.Item>
    </FormModal>
  );
};

export default FlightForm;
