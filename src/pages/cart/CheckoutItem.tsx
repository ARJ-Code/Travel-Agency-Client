import { FC } from "react";
import { Checkbox, DatePicker, Tag, Typography } from "antd";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { CartItem } from "../../types/cart";
import { formatMoney } from "../../common/format";
import { offerDateLabels } from "../../common/offers/functions";
import { itemDates } from "../../common/cart";
import { PolicyOf } from "../../common/payments/policy";
import CancellationPolicyView from "../../common/payments/CancellationPolicyView";
import { TripPerson, travelersOf } from "./checkout";

export interface CheckoutItemProps {
  item: CartItem;
  people: TripPerson[];
  // the people unchecked in this item
  excluded: string[];
  onToggle: (key: string, travels: boolean) => void;
  travelDate?: dayjs.Dayjs;
  onTravelDate: (date?: dayjs.Dayjs) => void;
  policy?: PolicyOf;
  // after trying to pay: say what is missing
  showErrors: boolean;
}

// An item of the checkout: who travels in it (everyone by default, never more
// than its places), the date of the trip if it has no dates, its cancellation
// policy and what it costs.
const CheckoutItem: FC<CheckoutItemProps> = ({
  item,
  people,
  excluded,
  onToggle,
  travelDate,
  onTravelDate,
  policy,
  showErrors,
}) => {
  const { t } = useTranslation("cart");
  const travelers = travelersOf(people, excluded);
  const count = travelers.length;
  const dates = offerDateLabels(itemDates(item), "DD MMM YYYY");

  return (
    <section className="checkout-item" aria-label={item.name}>
      <div className="checkout-item-head">
        <div>
          <Typography.Text strong>{item.name}</Typography.Text>{" "}
          <Tag>{item.isSingleOffer ? t("page.offer") : t("page.package")}</Tag>
          <br />
          <Typography.Text type="secondary">
            {dates.start} · {dates.end}
          </Typography.Text>
        </div>
        <span className="cart-item-price">
          {t("checkout.subtotal", {
            price: formatMoney(item.price, item.currency),
            count,
            subtotal: formatMoney(item.price * count, item.currency),
          })}
        </span>
      </div>

      <Typography.Text type="secondary">{t("checkout.whoTravels")}</Typography.Text>
      <div className="checkout-item-travelers">
        {people.map((person) => {
          const travels = !excluded.includes(person.key);
          return (
            <Checkbox
              key={person.key}
              checked={travels}
              disabled={!travels && count >= item.availability}
              onChange={(e) => onToggle(person.key, e.target.checked)}
            >
              {person.label}
            </Checkbox>
          );
        })}
      </div>
      {count > item.availability && (
        <Typography.Text type="danger" className="checkout-item-error">
          {t("checkout.tooMany", { count: item.availability })}
        </Typography.Text>
      )}
      {showErrors && count === 0 && people.length > 0 && (
        <Typography.Text type="danger" className="checkout-item-error">
          {t("checkout.noOneTravels")}
        </Typography.Text>
      )}

      {!item.startDate && (
        <div className="checkout-item-date">
          <Typography.Text type="secondary">{t("checkout.travelDate")}</Typography.Text>
          <DatePicker
            format="DD/MM/YYYY"
            aria-label={t("checkout.travelDate")}
            value={travelDate}
            status={showErrors && !travelDate ? "error" : undefined}
            onChange={(date) => onTravelDate(date ?? undefined)}
            disabledDate={(current) =>
              current < dayjs().endOf("day") ||
              (!!item.saleUntil && current > dayjs(item.saleUntil))
            }
          />
          {showErrors && !travelDate && (
            <Typography.Text type="danger">{t("checkout.travelDateRequired")}</Typography.Text>
          )}
        </div>
      )}

      {policy && (
        <div className="checkout-item-policy">
          <Typography.Text strong>{t("checkout.cancellationPolicy")}</Typography.Text>
          <CancellationPolicyView policy={policy.tiers} isDefault={policy.isDefault} />
        </div>
      )}
    </section>
  );
};

export default CheckoutItem;
