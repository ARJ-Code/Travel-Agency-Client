import { FC } from "react";
import { Form, Input, InputNumber } from "antd";
import { useTranslation } from "react-i18next";
import LogoUpload from "./LogoUpload";

// the phone of an agency, as the API validates it
export const phonePattern = /^\+?[0-9 ()-]{6,30}$/;

export interface AgencyProfileFieldsProps {
  // the name of the field of the agency's name: nameAgency in the
  // registration (name is its admin's), name elsewhere
  nameField?: string;
  // name, legal name, tax id and country: only the platform changes them
  // once the agency is registered
  sensitive?: "edit" | "readonly";
  // the whole profile read-only (the employees of an agency)
  disabled?: boolean;
  // the url of the current logo, to show it
  logoUrl?: string | null;
}

// The profile of an agency, as fields of a two column form (a Form.Item with
// span-2 takes the whole row): the identity of the agency, how to contact it,
// its description and its logo. Named as the API names them.
const AgencyProfileFields: FC<AgencyProfileFieldsProps> = ({
  nameField = "name",
  sensitive = "edit",
  disabled = false,
  logoUrl,
}) => {
  const { t } = useTranslation();
  const locked = disabled || sensitive === "readonly";
  const required = (message: string) => ({ required: !locked, message });

  return (
    <>
      <Form.Item
        name={nameField}
        label={t("agencyFields.name")}
        rules={[required(t("agencyFields.introduceName"))]}
      >
        <Input disabled={locked} autoComplete="organization" />
      </Form.Item>
      <Form.Item
        name="legalName"
        label={t("agencyFields.legalName")}
        rules={[required(t("agencyFields.introduceLegalName")), { max: 200, message: t("agencyFields.tooLong", { max: 200 }) }]}
      >
        <Input disabled={locked} />
      </Form.Item>
      <Form.Item
        name="taxId"
        label={t("agencyFields.taxId")}
        rules={[required(t("agencyFields.introduceTaxId")), { max: 50, message: t("agencyFields.tooLong", { max: 50 }) }]}
      >
        <Input disabled={locked} />
      </Form.Item>
      <Form.Item
        name="country"
        label={t("agencyFields.country")}
        rules={[required(t("agencyFields.introduceCountry")), { max: 100, message: t("agencyFields.tooLong", { max: 100 }) }]}
      >
        <Input disabled={locked} autoComplete="country-name" />
      </Form.Item>
      {sensitive === "readonly" && !disabled && (
        <p className="span-2 agency-locked-note">{t("agencyFields.lockedNote")}</p>
      )}
      <Form.Item
        name="address"
        label={t("agencyFields.address")}
        className="span-2"
        rules={[
          { required: !disabled, message: t("agencyFields.introduceAddress") },
          { max: 300, message: t("agencyFields.tooLong", { max: 300 }) },
        ]}
      >
        <Input disabled={disabled} autoComplete="street-address" />
      </Form.Item>
      <Form.Item
        name="phone"
        label={t("agencyFields.phone")}
        rules={[
          { required: !disabled, message: t("agencyFields.introducePhone") },
          { pattern: phonePattern, message: t("agencyFields.invalidPhone") },
        ]}
      >
        <Input disabled={disabled} autoComplete="tel" placeholder="+53 7 832 7000" />
      </Form.Item>
      <Form.Item
        name="contactEmail"
        label={t("agencyFields.contactEmail")}
        rules={[
          { required: !disabled, message: t("agencyFields.introduceContactEmail") },
          { type: "email", message: t("agencyFields.invalidEmail") },
        ]}
      >
        <Input disabled={disabled} placeholder="info@agency.com" />
      </Form.Item>
      <Form.Item
        name="website"
        label={t("agencyFields.website")}
        rules={[
          { type: "url", message: t("agencyFields.invalidWebsite") },
          { pattern: /^https?:\/\//i, message: t("agencyFields.invalidWebsite") },
          { max: 300, message: t("agencyFields.tooLong", { max: 300 }) },
        ]}
      >
        <Input disabled={disabled} placeholder="https://agency.com" />
      </Form.Item>
      <Form.Item
        name="faxNumber"
        label={t("agencyFields.faxNumber")}
        rules={[{ type: "number", min: 1, message: t("agencyFields.faxNumberMin") }]}
      >
        <InputNumber
          disabled={disabled}
          min={1}
          precision={0}
          controls={false}
          style={{ width: "100%" }}
        />
      </Form.Item>
      <Form.Item
        name="description"
        label={t("agencyFields.description")}
        className="span-2"
        rules={[{ max: 2000, message: t("agencyFields.tooLong", { max: 2000 }) }]}
      >
        <Input.TextArea disabled={disabled} rows={3} showCount maxLength={2000} />
      </Form.Item>
      <Form.Item name="logoId" label={t("agencyFields.logo")} className="span-2">
        <LogoUpload url={logoUrl} disabled={disabled} />
      </Form.Item>
    </>
  );
};

export default AgencyProfileFields;
