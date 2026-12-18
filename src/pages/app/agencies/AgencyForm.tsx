import { FC, useEffect } from "react";
import { Form } from "antd";
import { useTranslation } from "react-i18next";
import { AdminAgency } from "../../../types/admin";
import { AgencyProfileForm } from "../../../types/agency";
import { ApiResponse } from "../../../types/api";
import FormModal from "../../../common/FormModal";
import AgencyProfileFields from "../../../common/agency/AgencyProfileFields";

// The admin of the app edits the whole profile of an agency, the fields its
// users cannot change (name, legal name, tax id, country) included.
const AgencyForm: FC<{
  agency?: AdminAgency;
  onCancel: () => void;
  onOk: (form: AgencyProfileForm) => Promise<ApiResponse<unknown>>;
}> = ({ agency, onCancel, onOk }) => {
  const { t } = useTranslation("app");
  const [form] = Form.useForm<AgencyProfileForm>();

  useEffect(() => {
    if (!agency) return;
    form.resetFields();
    form.setFieldsValue({
      name: agency.name,
      legalName: agency.legalName,
      taxId: agency.taxId,
      countryCode: agency.countryCode ?? undefined,
      address: agency.address,
      phone: agency.phone,
      contactEmail: agency.contactEmail,
      website: agency.website ?? undefined,
      description: agency.description ?? undefined,
      faxNumber: agency.faxNumber ?? undefined,
      logoId: agency.logoId ?? undefined,
    });
  }, [agency, form]);

  return (
    <FormModal
      open={!!agency}
      title={t("agencies.editTitle", { name: agency?.name ?? "" })}
      form={form}
      size="lg"
      onCancel={onCancel}
      onFinish={(values) =>
        onOk({
          ...values,
          website: values.website || undefined,
          description: values.description || undefined,
          faxNumber: values.faxNumber ?? undefined,
          logoId: values.logoId ?? undefined,
        })
      }
    >
      <AgencyProfileFields logoUrl={agency?.logoUrl} />
    </FormModal>
  );
};

export default AgencyForm;
