import { FC } from "react";
import { Col, Form, Input, Row } from "antd";
import { useTranslation } from "react-i18next";

// the name, identity document and nationality of a person, side by side on
// wide screens
const IdentityFields: FC<{
  path?: (string | number)[];
  disabled?: boolean;
}> = ({ path = [], disabled }) => {
  const { t } = useTranslation("reserve");

  return (
    <Row gutter={16}>
      <Col xs={24} md={8}>
        <Form.Item
          name={[...path, "name"]}
          label={t("identity.fullName")}
          rules={[{ required: true, message: t("identity.nameRequired") }]}
        >
          <Input placeholder={t("identity.namePlaceholder")} disabled={disabled} />
        </Form.Item>
      </Col>
      <Col xs={24} md={8}>
        <Form.Item
          name={[...path, "identityDocument"]}
          label={t("identity.identityDocument")}
          rules={[
            { required: true, message: t("identity.identityDocumentRequired") },
          ]}
        >
          <Input placeholder={t("identity.identityDocumentPlaceholder")} disabled={disabled} />
        </Form.Item>
      </Col>
      <Col xs={24} md={8}>
        <Form.Item
          name={[...path, "nationality"]}
          label={t("identity.nationality")}
          rules={[{ required: true, message: t("identity.nationalityRequired") }]}
        >
          <Input placeholder={t("identity.nationalityPlaceholder")} disabled={disabled} />
        </Form.Item>
      </Col>
    </Row>
  );
};

export default IdentityFields;
