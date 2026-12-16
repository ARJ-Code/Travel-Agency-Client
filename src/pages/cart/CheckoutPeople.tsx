import { FC } from "react";
import { Button, Card, Checkbox, Form, FormInstance, Typography } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { DefaultOptionType } from "antd/es/select";
import IdentityFields from "../../common/IdentityFields";
import RemoteSelect from "../../common/RemoteSelect";
import { odataOptions } from "../../common/odataOptions";
import { traveler } from "../../api/tourist";

const travelerOptions = odataOptions(traveler().get, {
  label: (v) => `${v.name} · ${v.identityDocument}`,
  select: ["id", "name", "identityDocument"],
});

export interface SavedTraveler {
  id: string;
  label: string;
}

export interface CheckoutPeopleProps {
  // the form of the new people: newPeople.<key>.name...
  form: FormInstance;
  // the name of the tourist, from the session (none: they cannot travel)
  selfLabel?: string;
  includeSelf: boolean;
  onIncludeSelf: (include: boolean) => void;
  travelers: SavedTraveler[];
  onTravelers: (travelers: SavedTraveler[]) => void;
  newKeys: string[];
  onAdd: () => void;
  onRemove: (key: string) => void;
  // how many more people fit in a checkout
  room: number;
  saveTravelers: boolean;
  onSaveTravelers: (save: boolean) => void;
}

// The people of the trip, entered once: the tourist, saved travelers and new
// people, who can be saved as travelers after the checkout.
const CheckoutPeople: FC<CheckoutPeopleProps> = ({
  form,
  selfLabel,
  includeSelf,
  onIncludeSelf,
  travelers,
  onTravelers,
  newKeys,
  onAdd,
  onRemove,
  room,
  saveTravelers,
  onSaveTravelers,
}) => {
  const { t } = useTranslation("cart");

  return (
    <Card title={t("checkout.people")} className="checkout-section">
      <Typography.Paragraph type="secondary">{t("checkout.peopleHelp")}</Typography.Paragraph>
      {selfLabel && (
        <Checkbox
          checked={includeSelf}
          disabled={!includeSelf && room <= 0}
          onChange={(e) => onIncludeSelf(e.target.checked)}
          className="checkout-self"
        >
          {t("checkout.includeYourself")} · {selfLabel}
        </Checkbox>
      )}

      <Form form={form} layout="vertical" requiredMark="optional">
        <Form.Item label={t("checkout.savedTravelers")}>
          <RemoteSelect
            mode="multiple"
            fetchOptions={travelerOptions}
            placeholder={t("checkout.savedTravelersPlaceholder")}
            aria-label={t("checkout.savedTravelers")}
            value={travelers.map((x) => x.id)}
            maxCount={travelers.length + Math.max(room, 0)}
            onChange={(ids: string[], options) => {
              const chosen = (Array.isArray(options) ? options : [options]) as DefaultOptionType[];
              onTravelers(
                ids.map((id, i) => ({
                  id,
                  label:
                    travelers.find((x) => x.id === id)?.label ?? String(chosen[i]?.label ?? id),
                }))
              );
            }}
          />
        </Form.Item>

        {newKeys.map((key, idx) => (
          <Card
            key={key}
            size="small"
            className="mb-5"
            title={t("checkout.newPerson", { number: idx + 1 })}
            extra={
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                aria-label={t("checkout.removePerson", { number: idx + 1 })}
                onClick={() => onRemove(key)}
              />
            }
          >
            <IdentityFields path={["newPeople", key]} />
          </Card>
        ))}
        <Button type="dashed" block icon={<PlusOutlined />} onClick={onAdd} disabled={room <= 0}>
          {t("checkout.addPerson")}
        </Button>
        {newKeys.length > 0 && (
          <Checkbox
            checked={saveTravelers}
            onChange={(e) => onSaveTravelers(e.target.checked)}
            className="checkout-save-travelers"
          >
            {t("checkout.saveTravelers")}
          </Checkbox>
        )}
      </Form>
    </Card>
  );
};

export default CheckoutPeople;
