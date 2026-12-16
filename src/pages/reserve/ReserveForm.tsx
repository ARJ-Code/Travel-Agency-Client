import { Button, Card, Checkbox, DatePicker, Form, Radio, Typography, message } from "antd";
import dayjs from "dayjs";
import { FC, useEffect, useState, useEffectEvent } from "react";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { UserIdentityForm } from "../../types/auth";
import { ApiResponse } from "../../types/api";
import FormModal from "../../common/FormModal";
import { OfferDates } from "../../common/offers/functions";
import IdentityFields from "../../common/IdentityFields";
import RemoteSelect, { FetchOptions } from "../../common/RemoteSelect";
import { CancellationTier, SavedPaymentMethod } from "../../types/payments";
import CancellationPolicyView from "../../common/payments/CancellationPolicyView";

// the value of "pay with a new method" among the saved ones
export const NEW_PAYMENT_METHOD = "new";

export interface ReserveData {
  userIdentities: UserIdentityForm[];
  // the people typed in the form (without the reserver), to save them
  newPeople: UserIdentityForm[];
  // saved travelers that also travel
  travelerIds: string[];
  saveTravelers: boolean;
  name: string;
  identityDocument: string;
  nationality: string;
  // a saved payment method, or NEW_PAYMENT_METHOD to pay with Stripe
  paymentMethodId?: string;
  // save the new method for the next payments
  savePaymentMethod: boolean;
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
  // the saved travelers of the tourist: with them, the form lets them pick
  // some and save the new people
  travelers?: FetchOptions;
  // online: the saved payment methods of the tourist (the default one chosen)
  paymentMethods?: SavedPaymentMethod[];
  // the cancellation policy of the agency, shown before reserving
  policy?: { tiers: CancellationTier[]; isDefault: boolean };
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

const ReserveForm: FC<ReserveFormProps> = ({
  onOk,
  availability,
  dates,
  open,
  isOnline,
  onCancel,
  userIdentity,
  travelers,
  paymentMethods = [],
  policy,
}) => {
  const { t } = useTranslation("reserve");
  const [form] = Form.useForm<ReserveFormValues>();
  const travelerIds: string[] = Form.useWatch("travelerIds", form) ?? [];
  const typedPeople: number = Form.useWatch("userIdentities", form)?.length ?? 0;
  const paymentMethodId: string | undefined = Form.useWatch("paymentMethodId", form);
  const defaultMethod = (paymentMethods.find((x) => x.isDefault) ?? paymentMethods[0])?.id;

  const [includeReserver, setIncludeReserver] = useState(true);

  // with the reserver included, drop the last person if it no longer fits
  const onIncludeReserver = useEffectEvent(() => {
    const values = form.getFieldsValue();

    if (includeReserver && values.userIdentities) {
      if (values.userIdentities.length + travelerIds.length + 1 > availability) {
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
        travelerIds: [],
        saveTravelers: false,
        paymentMethodId: defaultMethod ?? NEW_PAYMENT_METHOD,
        savePaymentMethod: false,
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
      title={t("reserveForm.title")}
      form={form}
      onCancel={onCancel}
      okText={t("reserveForm.ok")}
      size="lg"
      onFinish={async (values) => {
        const newPeople = values.userIdentities ?? [];
        let userIdentities = newPeople;

        if (includeReserver) {
          userIdentities = userIdentities.concat([
            values.userIdentity,
          ]);
        }

        if (userIdentities.length + travelerIds.length === 0) {
          message.error(t("reserveForm.personRequired"));
          return;
        }

        if (!isUnique(userIdentities)) {
          message.error(t("reserveForm.repeated"));
          return;
        }

        return onOk({
          ...values,
          ...values.userIdentity,
          userIdentities,
          newPeople,
          travelerIds,
          saveTravelers: !!values.saveTravelers,
          savePaymentMethod: !!values.savePaymentMethod,
        });
      }}
    >
      <Card
        size="small"
        className="span-2 mb-5"
        title={isOnline ? t("reserveForm.you") : t("reserveForm.reserver")}
        extra={
          <Checkbox
            checked={includeReserver}
            onChange={(e) => setIncludeReserver(e.target.checked)}
          >
            {isOnline ? t("reserveForm.includeYourself") : t("reserveForm.includeReserver")}
          </Checkbox>
        }
      >
        <IdentityFields path={["userIdentity"]} disabled={isOnline} />
      </Card>

      {travelers && (
        <Form.Item
          name="travelerIds"
          label={t("reserveForm.savedTravelers")}
          className="span-2"
          extra={t("reserveForm.savedTravelersHelp")}
        >
          <RemoteSelect
            mode="multiple"
            fetchOptions={travelers}
            placeholder={t("reserveForm.savedTravelersPlaceholder")}
            maxCount={Math.max(
              availability - (includeReserver ? 1 : 0) - typedPeople,
              travelerIds.length
            )}
          />
        </Form.Item>
      )}

      <Form.List name="userIdentities">
        {(fields, { add, remove }) => (
          <>
            {fields.map((field, idx) => (
              <Card
                key={field.key}
                size="small"
                className="span-2 mb-5"
                title={t("reserveForm.person", { number: idx + 1 })}
                extra={
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label={t("reserveForm.removePerson", { number: idx + 1 })}
                    onClick={() => remove(field.name)}
                  />
                }
              >
                <IdentityFields path={[field.name]} />
              </Card>
            ))}
            {(includeReserver ? fields.length + 1 : fields.length) + travelerIds.length <
              availability && (
              <Form.Item className="span-2">
                <Button
                  type="dashed"
                  onClick={() => add()}
                  block
                  icon={<PlusOutlined />}
                >
                  {t("reserveForm.addPerson")}
                </Button>
              </Form.Item>
            )}
          </>
        )}
      </Form.List>

      {travelers && (
        <Form.Item name="saveTravelers" valuePropName="checked" className="span-2">
          <Checkbox>{t("reserveForm.saveTravelers")}</Checkbox>
        </Form.Item>
      )}

      {!dates.startDate && (
        <Form.Item
          label={t("reserveForm.travelDate")}
          name="travelDate"
          rules={[{ required: true, message: t("reserveForm.travelDateRequired") }]}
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
        <Card size="small" className="span-2 mb-5" title={t("reserveForm.payment")}>
          {paymentMethods.length > 0 && (
            <Form.Item name="paymentMethodId" className="mb-0">
              <Radio.Group className="payment-methods-choice">
                {paymentMethods.map((method) => (
                  <Radio key={method.id} value={method.id}>
                    {method.label}
                    {method.isDefault && (
                      <Typography.Text type="secondary"> · {t("reserveForm.default")}</Typography.Text>
                    )}
                  </Radio>
                ))}
                <Radio value={NEW_PAYMENT_METHOD}>{t("reserveForm.newMethod")}</Radio>
              </Radio.Group>
            </Form.Item>
          )}
          {(paymentMethodId ?? NEW_PAYMENT_METHOD) === NEW_PAYMENT_METHOD ? (
            <>
              <Typography.Paragraph type="secondary">
                {t("reserveForm.payWithStripe")}
              </Typography.Paragraph>
              <Form.Item name="savePaymentMethod" valuePropName="checked" className="mb-0">
                <Checkbox>{t("reserveForm.savePaymentMethod")}</Checkbox>
              </Form.Item>
            </>
          ) : (
            <Typography.Paragraph type="secondary" className="mb-0">
              {t("reserveForm.chargedAtOnce")}
            </Typography.Paragraph>
          )}
        </Card>
      )}

      {policy && (
        <Card size="small" className="span-2" title={t("reserveForm.cancellationPolicy")}>
          <CancellationPolicyView policy={policy.tiers} isDefault={policy.isDefault} />
        </Card>
      )}
    </FormModal>
  );
};

export default ReserveForm;
