import { Button, Card, Checkbox, Col, DatePicker, Form, Input, Row, message } from "antd";
import dayjs from "dayjs";
import { FC, useEffect, useState, useEffectEvent } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { UserIdentityForm } from "../../types/auth";
import { ApiResponse } from "../../types/api";
import FormModal from "../../common/FormModal";
import { OfferDates } from "../../common/offers/functions";

export interface ReserveData {
  userIdentities: UserIdentityForm[];
  name: string;
  identityDocument: string;
  nationality: string;
  creditCard?: string;
  // only for an offer or package without fixed dates
  travelDate?: dayjs.Dayjs;
}

// the fields of the form: the reserver nested as the API names it
type ReserveFormValues = Omit<
  ReserveData,
  "name" | "identityDocument" | "nationality"
> & { userIdentity: UserIdentityForm };

export interface ReserveFormProps {
  availability: number;
  // the dates of the offer or package: without fixed ones, the form asks for
  // the date of the trip, from tomorrow to the end of the sale
  dates: OfferDates;
  // saves the reserve; the modal stays open until the API answers ok
  onOk: (values: ReserveData) => Promise<ApiResponse<unknown> | void>;
  onCancel: () => void;
  open: boolean;
  isOnline: boolean;
  userIdentity?: UserIdentityForm;
}

function isUnique(list: UserIdentityForm[]): boolean {
  const map = new Map<string, boolean>();

  for (const item of list) {
    const key = `${item.identityDocument}-${item.name}-${item.nationality}`;

    if (map.has(key)) {
      return false;
    }

    map.set(key, true);
  }

  return true;
}

// the name, identity document and nationality of a person, side by side on
// wide screens
const IdentityFields: FC<{
  path?: (string | number)[];
  disabled?: boolean;
}> = ({ path = [], disabled }) => (
  <Row gutter={16}>
    <Col xs={24} md={8}>
      <Form.Item
        name={[...path, "name"]}
        label="Full name"
        rules={[{ required: true, message: "Introduce the name" }]}
      >
        <Input placeholder="Ana Pérez" disabled={disabled} />
      </Form.Item>
    </Col>
    <Col xs={24} md={8}>
      <Form.Item
        name={[...path, "identityDocument"]}
        label="Identity document"
        rules={[
          { required: true, message: "Introduce the identity document" },
        ]}
      >
        <Input placeholder="Passport or ID number" disabled={disabled} />
      </Form.Item>
    </Col>
    <Col xs={24} md={8}>
      <Form.Item
        name={[...path, "nationality"]}
        label="Nationality"
        rules={[{ required: true, message: "Introduce the nationality" }]}
      >
        <Input placeholder="Cuban" disabled={disabled} />
      </Form.Item>
    </Col>
  </Row>
);

const ReserveForm: FC<ReserveFormProps> = ({
  onOk,
  availability,
  dates,
  open,
  isOnline,
  onCancel,
  userIdentity,
}) => {
  const [form] = Form.useForm<ReserveFormValues>();

  const [includeReserver, setIncludeReserver] = useState(true);

  // with the reserver included, drop the last person if it no longer fits
  const onIncludeReserver = useEffectEvent(() => {
    const values = form.getFieldsValue();

    if (includeReserver && values.userIdentities) {
      if (values.userIdentities.length + 1 > availability) {
        form.setFieldsValue({
          ...values,
          userIdentities: values.userIdentities.filter(
            (_, idx) => idx !== values.userIdentities.length - 1
          ),
        });
      }
    }
  });
  useEffect(() => {
    onIncludeReserver();
  }, [includeReserver]);

  const onOpen = useEffectEvent(() => {
    if (open) {
      // the reserver is named as in the API (userIdentity), so the API errors
      // land on its fields
      form.setFieldsValue({
        userIdentity: {
          name: userIdentity?.name ?? "",
          identityDocument: userIdentity?.identityDocument ?? "",
          nationality: userIdentity?.nationality ?? "",
        },
        userIdentities: [],
        creditCard: "",
      });
      setIncludeReserver(true);
    }
  });
  useEffect(() => {
    onOpen();
  }, [open]);

  return (
    <FormModal
      open={open}
      title="New reserve"
      form={form}
      onCancel={onCancel}
      okText="Reserve"
      size="lg"
      onFinish={async (values) => {
        let userIdentities = values.userIdentities ?? [];

        if (includeReserver) {
          userIdentities = userIdentities.concat([
            values.userIdentity,
          ]);
        }

        if (userIdentities.length === 0) {
          message.error("Select at least one person");
          return;
        }

        if (!isUnique(userIdentities)) {
          message.error("There are repeated identities");
          return;
        }

        return onOk({ ...values, ...values.userIdentity, userIdentities });
      }}
    >
      <Card
        size="small"
        className="span-2 mb-5"
        title={isOnline ? "You" : "Reserver"}
        extra={
          <Checkbox
            checked={includeReserver}
            onChange={(e) => setIncludeReserver(e.target.checked)}
          >
            {isOnline ? "Include yourself" : "Include reserver"}
          </Checkbox>
        }
      >
        <IdentityFields path={["userIdentity"]} disabled={isOnline} />
      </Card>

      <Form.List name="userIdentities">
        {(fields, { add, remove }) => (
          <>
            {fields.map((field, idx) => (
              <Card
                key={field.key}
                size="small"
                className="span-2 mb-5"
                title={`Person ${idx + 1}`}
                extra={
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label={`Remove person ${idx + 1}`}
                    onClick={() => remove(field.name)}
                  />
                }
              >
                <IdentityFields path={[field.name]} />
              </Card>
            ))}
            {(includeReserver ? fields.length + 1 : fields.length) <
              availability && (
              <Form.Item className="span-2">
                <Button
                  type="dashed"
                  onClick={() => add()}
                  block
                  icon={<PlusOutlined />}
                >
                  Add a person
                </Button>
              </Form.Item>
            )}
          </>
        )}
      </Form.List>

      {!dates.startDate && (
        <Form.Item
          label="Travel date"
          name="travelDate"
          rules={[{ required: true, message: "Select the date of the trip" }]}
        >
          <DatePicker
            format="DD/MM/YYYY"
            disabledDate={(current) =>
              current < dayjs().endOf("day") ||
              (!!dates.saleUntil && current > dayjs(dates.saleUntil))
            }
          />
        </Form.Item>
      )}

      {isOnline && (
        <Form.Item
          label="Credit card"
          name="creditCard"
          rules={[
            { required: true, message: "Introduce the credit card" },
            {
              pattern: /^\d{12,19}$/,
              message: "The credit card has 12 to 19 digits, without spaces",
            },
          ]}
        >
          <Input
            placeholder="4111111111111111"
            inputMode="numeric"
            autoComplete="cc-number"
            maxLength={19}
          />
        </Form.Item>
      )}
    </FormModal>
  );
};

export default ReserveForm;
