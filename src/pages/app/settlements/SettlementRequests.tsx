import { useEffect, useEffectEvent, useState } from "react";
import { Button, Card, Empty, List, Popconfirm, Space, Tag, Typography, message } from "antd";
import { DollarOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { adminAgency } from "../../../api/admin";
import { AdminAgency } from "../../../types/admin";

// The agencies that asked to be settled before the end of the month, oldest
// first, to settle them from here (the settlements made are in Settlements)
const SettlementRequests = () => {
  const { t } = useTranslation("payments");
  const [requests, setRequests] = useState<AdminAgency[]>();
  const [settling, setSettling] = useState<string>();

  const load = async () => {
    const response = await adminAgency().get({
      select: ["id", "name", "payoutAccount", "settlementRequestedAt"],
      filter: { settlementRequestedAt: { ne: null } },
      orderBy: [["settlementRequestedAt", "asc"]],
      top: 100,
    });
    if (response.ok) setRequests((response.value ?? []).filter((x) => x.settlementRequestedAt));
    else message.error(response.message);
  };

  const onMount = useEffectEvent(() => {
    load();
  });
  useEffect(() => {
    onMount();
  }, []);

  const settle = async (agency: AdminAgency) => {
    setSettling(agency.id);
    const response = await adminAgency().settle(agency.id);
    setSettling(undefined);
    if (!response.ok) {
      message.error(response.message);
      return;
    }
    const count = response.value?.length ?? 0;
    message.success(
      count > 0
        ? t("agencies.settled", { name: agency.name, count })
        : t("agencies.nothingToSettle", { name: agency.name })
    );
    await load();
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("settlementsApp.requestsTitle")}</Typography.Title>
      </div>
      <Card className="m-10" loading={!requests}>
        {requests && requests.length === 0 ? (
          <Empty description={t("settlementsApp.noRequests")} />
        ) : (
          <>
            <Typography.Paragraph type="secondary">
              {t("settlementsApp.requests", { count: requests?.length ?? 0 })}
            </Typography.Paragraph>
            <List
              size="small"
              dataSource={requests}
              renderItem={(agency) => (
                <List.Item
                  actions={[
                    <Popconfirm
                      key="settle"
                      title={t("agencies.settleConfirm", { name: agency.name })}
                      okText={t("agencies.settle")}
                      onConfirm={() => settle(agency)}
                    >
                      <Button
                        size="small"
                        type="primary"
                        icon={<DollarOutlined />}
                        loading={settling === agency.id}
                        aria-label={t("agencies.settleAgency", { name: agency.name })}
                      >
                        {t("agencies.settle")}
                      </Button>
                    </Popconfirm>,
                  ]}
                >
                  <Space wrap>
                    <Typography.Text strong>{agency.name}</Typography.Text>
                    <Typography.Text type="secondary">
                      {t("settlementsApp.requestedAt", {
                        date: dayjs(agency.settlementRequestedAt).format("DD MMM YYYY, HH:mm"),
                      })}
                    </Typography.Text>
                    <Tag color={agency.payoutAccount === "Verified" ? "green" : "orange"}>
                      {t(`agencies.payoutStatus.${agency.payoutAccount}`)}
                    </Tag>
                  </Space>
                </List.Item>
              )}
            />
          </>
        )}
      </Card>
    </div>
  );
};

export default SettlementRequests;
