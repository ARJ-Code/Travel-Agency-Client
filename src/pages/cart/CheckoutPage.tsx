import { useContext, useEffect, useRef, useState } from "react";
import { Alert, Button, Card, Empty, Form, Typography, message } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { UserContext } from "../../context/UserContext";
import { cartKey, useCart } from "../../context/CartContext";
import { UserIdentityForm, UserTouristContext } from "../../types/auth";
import { CheckoutForm, CheckoutResult } from "../../types/cart";
import { ApiResponse } from "../../types/api";
import { PaymentOptions, PaymentStart } from "../../types/payments";
import { checkout, reserveOnline } from "../../api/reserves";
import { paymentMethods, traveler } from "../../api/tourist";
import { PolicyOf, policiesOf } from "../../common/payments/policy";
import { fieldPath } from "../../common/apiErrors";
import { formatMoney, formatTotals } from "../../common/format";
import { cartCurrencies } from "../../common/cart";
import PaymentModal from "../../common/payments/PaymentModal";
import CheckoutPeople, { SavedTraveler } from "./CheckoutPeople";
import CheckoutItem from "./CheckoutItem";
import {
  MAX_CHECKOUT_PEOPLE,
  TripPerson,
  buildCheckout,
  hasRepeated,
  travelersOf,
} from "./checkout";

type NewPeople = Record<string, Partial<UserIdentityForm> | undefined>;

const identityOf = (v: Partial<UserIdentityForm> = {}): UserIdentityForm => ({
  name: v.name ?? "",
  identityDocument: v.identityDocument ?? "",
  nationalityCode: v.nationalityCode ?? "",
});

// The checkout of the cart, a page of its own: the people of the trip once,
// who of them travels in each item (with its date and cancellation policy),
// and one payment for everything. Pay checks the page and opens the payment
// modal, where the tourist picks a saved method (the reserves are confirmed at
// once) or a new card in Stripe; POST /Checkout is sent from there, once, and
// the first reserve confirms the whole cart.
const CheckoutPage = () => {
  const { t } = useTranslation("cart");
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const { items, clear } = useCart();
  const [form] = Form.useForm<{ newPeople?: NewPeople }>();
  const newValues: NewPeople | undefined = Form.useWatch("newPeople", form);
  const identity = (user as UserTouristContext | null)?.userIdentity;

  const [includeSelf, setIncludeSelf] = useState(true);
  const [travelers, setTravelers] = useState<SavedTraveler[]>([]);
  const [newKeys, setNewKeys] = useState<string[]>([]);
  const nextKey = useRef(0);
  const [saveTravelers, setSaveTravelers] = useState(false);
  // by item (cartKey): the people unchecked in it, so new people travel in
  // every item by default
  const [excluded, setExcluded] = useState<Record<string, string[]>>({});
  const [travelDates, setTravelDates] = useState<Record<string, dayjs.Dayjs | undefined>>({});

  const [loaded, setLoaded] = useState(false);
  const [policies, setPolicies] = useState<Record<string, PolicyOf | undefined>>({});

  const [showErrors, setShowErrors] = useState(false);
  const [apiErrors, setApiErrors] = useState<string[]>([]);
  // the checkout checked on the page, paid in the modal
  const [order, setOrder] = useState<{
    form: CheckoutForm;
    sent: TripPerson[];
    newPeople?: NewPeople;
  }>();
  // the checkout made (its reserves wait for the payment): never made twice
  const [made, setMade] = useState<CheckoutResult>();
  const madeRef = useRef<CheckoutResult>(undefined);

  // the policies of the agencies of the cart, once
  useEffect(() => {
    let active = true;
    policiesOf(items.map((x) => x.agencyId)).then((agencyPolicies) => {
      if (!active) return;
      setPolicies(agencyPolicies);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the people of the trip in order: the tourist, the saved travelers and the
  // new ones (with the values given, the watched ones or the validated ones)
  const tripPeople = (values: NewPeople = {}): TripPerson[] => [
    ...(includeSelf && identity
      ? [
          {
            key: "self",
            label: t("checkout.you", { name: identity.name }),
            person: { identity: identityOf(identity) },
          },
        ]
      : []),
    ...travelers.map((x) => ({
      key: `traveler:${x.id}`,
      label: x.label,
      person: { travelerId: x.id },
    })),
    ...newKeys.map((key, idx) => ({
      key: `new:${key}`,
      label: values[key]?.name?.trim() || t("checkout.newPerson", { number: idx + 1 }),
      person: { identity: identityOf(values[key]) },
    })),
  ];

  const people = tripPeople(newValues);
  const room = MAX_CHECKOUT_PEOPLE - people.length;
  const countOf = (key: string) => travelersOf(people, excluded[key]).length;
  const currencies = cartCurrencies(items);
  const total = formatTotals(items.map((x) => ({ price: x.price * countOf(cartKey(x)), currency: x.currency })));
  // the amount of the payment (one currency), added up in cents
  const amount = items.reduce((sum, x) => sum + Math.round(x.price * countOf(cartKey(x)) * 100), 0) / 100;

  const finish = () => {
    clear();
    message.success(t("checkout.paid"));
    navigate("/reserve");
  };

  // the errors of the new people on their fields and the rest under the
  // total (the message stays in the payment modal)
  const onError = (response: ApiResponse<unknown>, sent: TripPerson[]) => {
    const fields: { name: (string | number)[]; errors: string[] }[] = [];
    const others: string[] = [];
    for (const [key, errors] of Object.entries(response.errors ?? {})) {
      const path = fieldPath(key).map((x) =>
        typeof x === "string" ? x.charAt(0).toLowerCase() + x.slice(1) : x
      );
      const person = path[0] === "people" && typeof path[1] === "number" ? sent[path[1]] : undefined;
      if (person?.key.startsWith("new:") && path[2] === "identity" && typeof path[3] === "string")
        fields.push({ name: ["newPeople", person.key.slice(4), path[3]], errors });
      else others.push(...errors);
    }
    form.setFields(fields as never);
    setApiErrors(others);
  };

  const pay = async () => {
    setShowErrors(true);
    setApiErrors([]);
    let values: { newPeople?: NewPeople };
    try {
      values = await form.validateFields();
    } catch {
      message.error(t("checkout.fixErrors"));
      return;
    }

    const all = tripPeople(values.newPeople);
    if (all.length === 0) return message.error(t("checkout.personRequired"));
    if (hasRepeated(all)) return message.error(t("checkout.repeated"));
    const invalid = items.some((item) => {
      const count = travelersOf(all, excluded[cartKey(item)]).length;
      return count === 0 || count > item.availability || (!item.startDate && !travelDates[cartKey(item)]);
    });
    if (invalid) return message.error(t("checkout.fixErrors"));

    const { form: body, sent } = buildCheckout(items, all, excluded, travelDates, {
      savePaymentMethod: false,
    });
    setOrder({ form: body, sent, newPeople: values.newPeople });
  };

  // from the payment modal: the reserves of the cart with how they are paid
  const create = async (options: PaymentOptions): Promise<PaymentStart> => {
    const response = await checkout({ ...order!.form, ...options });
    if (!response.ok || !response.value) {
      onError(response, order!.sent);
      return { ok: false, message: response.message };
    }

    madeRef.current = response.value;
    setMade(response.value);
    // the ones already saved answer 409: nothing to do
    if (saveTravelers)
      await Promise.all(
        newKeys.map((key) => traveler().create(identityOf(order!.newPeople?.[key])))
      );
    return {
      ok: true,
      message: response.message,
      clientSecret: response.value.clientSecret,
      paid: response.value.status === "Confirmed",
    };
  };

  if (items.length === 0)
    return (
      <div className="m-5 cart-page">
        <Empty className="cart-empty" description={t("checkout.empty")}>
          <Button type="primary" onClick={() => navigate("/cart")}>
            {t("checkout.goToCart")}
          </Button>
        </Empty>
      </div>
    );

  return (
    <div className="m-5 cart-page">
      <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate("/cart")} className="checkout-back">
        {t("checkout.backToCart")}
      </Button>
      <div className="app-header">
        <Typography.Title>{t("checkout.title")}</Typography.Title>
      </div>

      <div className="cart-layout">
        <div>
          <CheckoutPeople
            form={form}
            selfLabel={identity ? t("checkout.you", { name: identity.name }) : undefined}
            includeSelf={includeSelf}
            onIncludeSelf={setIncludeSelf}
            travelers={travelers}
            onTravelers={setTravelers}
            newKeys={newKeys}
            onAdd={() => setNewKeys((keys) => [...keys, `p${++nextKey.current}`])}
            onRemove={(key) => setNewKeys((keys) => keys.filter((x) => x !== key))}
            room={room}
            saveTravelers={saveTravelers}
            onSaveTravelers={setSaveTravelers}
          />

          <Card title={t("checkout.items")} className="checkout-section">
            {showErrors && people.length === 0 && (
              <Alert type="error" showIcon className="mb-5" title={t("checkout.personRequired")} />
            )}
            {items.map((item) => {
              const key = cartKey(item);
              return (
                <CheckoutItem
                  key={key}
                  item={item}
                  people={people}
                  excluded={excluded[key] ?? []}
                  onToggle={(person, travels) =>
                    setExcluded((prev) => {
                      const rest = (prev[key] ?? []).filter((x) => x !== person);
                      return { ...prev, [key]: travels ? rest : [...rest, person] };
                    })
                  }
                  travelDate={travelDates[key]}
                  onTravelDate={(date) => setTravelDates((prev) => ({ ...prev, [key]: date }))}
                  policy={policies[item.agencyId ?? ""]}
                  showErrors={showErrors}
                />
              );
            })}
          </Card>

        </div>

        <aside className="cart-summary">
          <span className="cart-summary-label">{t("checkout.summary")}</span>
          <ul className="cart-summary-lines">
            {items.map((item) => (
              <li key={cartKey(item)}>
                <span>
                  {item.name} × {countOf(cartKey(item))}
                </span>
                <span>{formatMoney(item.price * countOf(cartKey(item)), item.currency)}</span>
              </li>
            ))}
          </ul>
          <span className="cart-summary-label">{t("checkout.total")}</span>
          <span className="cart-summary-total">{total}</span>
          {currencies.length > 1 && (
            <Alert
              type="warning"
              showIcon
              className="mb-5"
              title={t("checkout.mixedCurrencies", { currencies: currencies.join(", ") })}
            />
          )}
          {apiErrors.length > 0 && (
            <Alert
              type="error"
              showIcon
              className="mb-5"
              title={
                <ul className="checkout-errors">
                  {apiErrors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              }
            />
          )}
          <Button
            type="primary"
            size="large"
            block
            disabled={!loaded || currencies.length > 1}
            onClick={pay}
          >
            {t("checkout.pay", { amount: total })}
          </Button>
        </aside>
      </div>

      <PaymentModal
        open={!!order}
        title={t("checkout.payTitle")}
        amount={made?.amount ?? amount}
        currency={made?.currency ?? currencies[0] ?? "USD"}
        expiresAt={made?.expiresAt}
        description={t("checkout.payDescription")}
        methods={() => paymentMethods().get()}
        create={create}
        createOnce
        onPaid={() => reserveOnline().confirm(madeRef.current!.reserveIds[0])}
        onSuccess={() => {
          setOrder(undefined);
          finish();
        }}
        onCancel={() => {
          setOrder(undefined);
          if (!madeRef.current) return;
          // the reserves are made: they wait for their payment in My reserves
          clear();
          message.info(t("checkout.payLater"));
          navigate("/reserve");
        }}
      />
    </div>
  );
};

export default CheckoutPage;
