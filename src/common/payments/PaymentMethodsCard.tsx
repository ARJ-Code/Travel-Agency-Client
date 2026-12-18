import { FC, useEffect, useEffectEvent, useState } from "react";
import { Button, Card, Empty, Popconfirm, Space, Tag, Tooltip, Typography, message } from "antd";
import { CreditCardOutlined, DeleteOutlined, StarOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { ApiResponse } from "../../types/api";
import { SavedPaymentMethod } from "../../types/payments";

export interface PaymentMethodsCardProps {
  // the methods of the payer: paymentMethods() of a tourist,
  // agencyPaymentMethods() of an agency
  controller: {
    get: () => Promise<ApiResponse<SavedPaymentMethod[]>>;
    remove: (id: string) => Promise<ApiResponse<unknown>>;
    setDefault: (id: string) => Promise<ApiResponse<unknown>>;
  };
  hint: string;
  empty: string;
  className?: string;
  // false when the page already has the title
  showTitle?: boolean;
}

// The payment methods a payer saved in Stripe when paying (only their
// labels): the default one is offered first in the payment modal; delete
// removes it from Stripe too.
const PaymentMethodsCard: FC<PaymentMethodsCardProps> = ({
  controller,
  hint,
  empty,
  className,
  showTitle = true,
}) => {
  const { t } = useTranslation("payments");
  const [methods, setMethods] = useState<SavedPaymentMethod[]>();

  const load = async () => {
    const response = await controller.get();
    if (response.ok) setMethods(response.value ?? []);
    else {
      setMethods([]);
      message.error(response.message);
    }
  };

  const onStart = useEffectEvent(load);
  useEffect(() => {
    onStart();
  }, []);

  const run = async (action: Promise<{ ok: boolean; message: string }>, done: string) => {
    const response = await action;
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    message.success(done);
    load();
  };

  return (
    <Card className={className} title={showTitle ? t("methods.title") : undefined} loading={!methods}>
      <Typography.Paragraph type="secondary">{hint}</Typography.Paragraph>
      {methods && methods.length === 0 ? (
        <Empty description={empty} />
      ) : (
        <ul className="payment-methods">
          {(methods ?? []).map((method) => (
            <li key={method.id} className="payment-method">
              <CreditCardOutlined className="payment-method-icon" />
              <div className="payment-method-text">
                <Space wrap size={4}>
                  <Typography.Text strong>{method.label}</Typography.Text>
                  {method.isDefault && <Tag color="gold">{t("methods.default")}</Tag>}
                </Space>
                <Typography.Text type="secondary">
                  {t("methods.savedAt", {
                    date: dayjs(method.createdAt).format("YYYY-MM-DD"),
                  })}
                </Typography.Text>
              </div>
              <Space size={2}>
                {!method.isDefault && (
                  <Tooltip title={t("methods.setDefault")}>
                    <Button
                      type="text"
                      icon={<StarOutlined />}
                      aria-label={t("methods.setDefaultOf", {
                        label: method.label,
                      })}
                      onClick={() => run(controller.setDefault(method.id), t("methods.defaultSet"))}
                    />
                  </Tooltip>
                )}
                <Popconfirm
                  title={t("methods.deleteConfirm", { label: method.label })}
                  onConfirm={() => run(controller.remove(method.id), t("methods.deleted"))}
                >
                  <Tooltip title={t("methods.delete")}>
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      aria-label={t("methods.deleteOf", {
                        label: method.label,
                      })}
                    />
                  </Tooltip>
                </Popconfirm>
              </Space>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

export default PaymentMethodsCard;
