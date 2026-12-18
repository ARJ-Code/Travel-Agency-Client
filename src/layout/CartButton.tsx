import { FC } from "react";
import { Badge, Button } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useCart } from "../context/CartContext";

// the cart of the tourist in the top bar, with how many items it has
const CartButton: FC = () => {
  const { t } = useTranslation("cart");
  const { items, enabled } = useCart();
  const navigate = useNavigate();

  if (!enabled) return null;

  return (
    <Badge count={items.length} size="small" offset={[-4, 4]} className="site-cart">
      <Button
        type="text"
        icon={<ShoppingCartOutlined />}
        aria-label={t("headerCount", { count: items.length })}
        onClick={() => navigate("/cart")}
      />
    </Badge>
  );
};

export default CartButton;
