import { FC, useEffect } from "react";
import { Form, Input, Select } from "antd";
import { FacilityFormType, FacilityType } from "../../../types/services";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("app");
  const [form] = Form.useForm<FacilityFormData>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (values) form.setFieldsValue(values);
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? t("facilityForm.edit") : t("facilityForm.new")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("shared.saveChanges") : t("facilityForm.create")}
      onFinish={(values) => onOk({ name: values.name, type: values.type })}
    >
      <Form.Item
        name="name"
        label={t("shared.name")}
        rules={[{ required: true, message: t("shared.introduceName") }]}
      >
        <Input placeholder="Wi-Fi" />
      </Form.Item>
      <Form.Item
        name="type"
        label={t("facilityForm.type")}
        rules={[{ required: true, message: t("facilityForm.selectType") }]}
      >
        <Select
          placeholder={t("facilityForm.typePlaceholder")}
          options={[
            FacilityType.Hotel,
            FacilityType.Flight,
            FacilityType.Excursion,
          ].map((x) => ({
            label: t(`facilityType.${FacilityType[x].toLowerCase()}`),
            key: x,
            value: x,
          }))}
        />
      </Form.Item>
    </FormModal>
  );
};

export default FacilityForm;
