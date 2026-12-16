import { FC } from "react";
import { Button, message } from "antd";
import { CheckOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { MAX_CART_ITEMS, useCart } from "../context/CartContext";
import { CartItem } from "../types/cart";

// The button of an offer or package for tourists: add it to the cart or, once
// there, go to the cart. Nothing for anyone else.
const AddToCart: FC<{ item: CartItem }> = ({ item }) => {
  const { t } = useTranslation("cart");
  const { enabled, has, add, items } = useCart();
  const navigate = useNavigate();

  if (!enabled) return null;

  const full = items.length >= MAX_CART_ITEMS;

  return (
    <div className="center-content mt-5">
      {has(item) ? (
        <Button icon={<CheckOutlined />} onClick={() => navigate("/cart")}>
          {t("inCart")}
        </Button>
      ) : (
        <Button
          type="primary"
          icon={<ShoppingCartOutlined />}
          disabled={item.availability <= 0}
          onClick={() => {
            if (full) return message.warning(t("full", { count: MAX_CART_ITEMS }));
            add(item);
            message.success(t("added", { name: item.name }));
          }}
        >
          {t("add")}
        </Button>
      )}
    </div>
  );
};

export default AddToCart;
