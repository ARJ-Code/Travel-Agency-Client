import { Alert, Button, Empty, Popconfirm, Tag, Typography, message } from "antd";
import { DeleteOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useCart } from "../../context/CartContext";
import { formatMoney, formatTotals } from "../../common/format";
import { offerDateLabels } from "../../common/offers/functions";
import { cartCurrencies, itemDates } from "../../common/cart";

const dateFormat = "DD MMM YYYY";

// The cart of the tourist: its offers and packages, what one person pays in
// each, and the way to the checkout.
const CartPage = () => {
  const { t } = useTranslation("cart");
  const { items, remove, clear } = useCart();
  const navigate = useNavigate();
  const currencies = cartCurrencies(items);

  if (items.length === 0)
    return (
      <div className="m-5 cart-page">
        <div className="app-header">
          <Typography.Title>{t("page.title")}</Typography.Title>
        </div>
        <Empty
          className="cart-empty"
          image={<ShoppingCartOutlined className="cart-empty-icon" />}
          description={
            <>
              <Typography.Text strong>{t("page.empty")}</Typography.Text>
              <br />
              <Typography.Text type="secondary">{t("page.emptyHelp")}</Typography.Text>
            </>
          }
        >
          <div className="cart-empty-actions">
            <Button type="primary" onClick={() => navigate("/offer/hotel")}>
              {t("page.browseOffers")}
            </Button>
            <Button onClick={() => navigate("/package")}>{t("page.browsePackages")}</Button>
          </div>
        </Empty>
      </div>
    );

  return (
    <div className="m-5 cart-page">
      <div className="app-header">
        <Typography.Title>{t("page.title")}</Typography.Title>
      </div>
      <div className="cart-layout">
        <ul className="cart-items">
          {items.map((item) => {
            const dates = offerDateLabels(itemDates(item), dateFormat);
            return (
              <li key={`${item.isSingleOffer}-${item.id}`} className="cart-item">
                {item.image && <img src={item.image} alt="" className="cart-item-image" />}
                <div className="cart-item-body">
                  <div className="cart-item-title">
                    <Typography.Text strong>{item.name}</Typography.Text>
                    <Tag>{item.isSingleOffer ? t("page.offer") : t("page.package")}</Tag>
                  </div>
                  <Typography.Text type="secondary">
                    {dates.start} · {dates.end}
                  </Typography.Text>
                  <Typography.Text type="secondary" className="cart-item-left">
                    {t("page.left", { count: item.availability })}
                  </Typography.Text>
                </div>
                <div className="cart-item-end">
                  <span className="cart-item-price">
                    {t("page.perPerson", { price: formatMoney(item.price, item.currency) })}
                  </span>
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    aria-label={t("page.remove", { name: item.name })}
                    onClick={() => {
                      remove(item);
                      message.info(t("page.removed", { name: item.name }));
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <aside className="cart-summary">
          <span className="cart-summary-label">{t("page.total")}</span>
          <span className="cart-summary-total">{formatTotals(items)}</span>
          <Typography.Paragraph type="secondary">{t("page.totalHelp")}</Typography.Paragraph>
          {currencies.length > 1 && (
            <Alert
              type="warning"
              showIcon
              className="mb-5"
              title={t("page.mixedCurrencies", { currencies: currencies.join(", ") })}
            />
          )}
          <Button type="primary" block size="large" onClick={() => navigate("/checkout")}>
            {t("page.checkout")}
          </Button>
          <Popconfirm title={t("page.clearConfirm")} onConfirm={clear}>
            <Button type="text" block className="mt-1">
              {t("page.clear")}
            </Button>
          </Popconfirm>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
