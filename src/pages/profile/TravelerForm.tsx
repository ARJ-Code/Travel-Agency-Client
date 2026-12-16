import { FC, useEffect } from "react";
import { Form } from "antd";
import { useTranslation } from "react-i18next";
import { UserIdentityForm } from "../../types/auth";
import FormModal from "../../common/FormModal";
import { EntityFormProps } from "../../common/CrudPage";
import IdentityFields from "../../common/IdentityFields";

export type TravelerFormProps = EntityFormProps<UserIdentityForm, UserIdentityForm>;

// a person the tourist saves to reserve for them again
const TravelerForm: FC<TravelerFormProps> = ({ onOk, onCancel, values, open }) => {
  const { t } = useTranslation("profile");
  const [form] = Form.useForm<UserIdentityForm>();

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (values) form.setFieldsValue(values);
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? t("travelers.edit") : t("travelers.new")}
      form={form}
      onCancel={onCancel}
      onFinish={(values) =>
        onOk({
          name: values.name,
          identityDocument: values.identityDocument,
          nationalityCode: values.nationalityCode,
        })
      }
    >
      <div className="span-2">
        <IdentityFields />
      </div>
    </FormModal>
  );
};

export default TravelerForm;
