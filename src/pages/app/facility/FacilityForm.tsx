import { FC, useEffect } from "react";
import { Form, Input, Select } from "antd";
import { FacilityFormType, FacilityType } from "../../../types/services";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";

export interface FacilityFormData {
  name: string;
  type: FacilityType;
}

export type FacilityFormProps = EntityFormProps<
  FacilityFormType,
  FacilityFormData
>;

const FacilityForm: FC<FacilityFormProps> = ({
  onOk,
  onCancel,
  values,
  open,
}) => {
  const [form] = Form.useForm<FacilityFormData>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (values) form.setFieldsValue(values);
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? "Edit facility" : "New facility"}
      form={form}
      onCancel={onCancel}
      okText={values ? "Save changes" : "Create facility"}
      onFinish={(values) => onOk({ name: values.name, type: values.type })}
    >
      <Form.Item
        name="name"
        label="Name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Wi-Fi" />
      </Form.Item>
      <Form.Item
        name="type"
        label="Type"
        rules={[{ required: true, message: "Select the type" }]}
      >
        <Select
          placeholder="Hotel, flight or excursion"
          options={[
            FacilityType.Hotel,
            FacilityType.Flight,
            FacilityType.Excursion,
          ].map((x) => ({ label: FacilityType[x], key: x, value: x }))}
        />
      </Form.Item>
    </FormModal>
  );
};

export default FacilityForm;
