import { useContext, useEffect, useState, useEffectEvent } from "react";
import { Button, Card, Form, Input, InputNumber, Table, Typography, message } from "antd";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { agencyFee } from "../../../api/agency";
import { AgencyFee, AgencyFeeChange, AgencyFeeForm } from "../../../types/agency";
import { Roles } from "../../../types/auth";
import { UserContext } from "../../../context/UserContext";
import { showApiErrors } from "../../../common/apiErrors";
import { formatMoney } from "../../../common/format";
import { PAGE_SIZE_OPTIONS, usePagination } from "../../../common/pagination";
import { useIsMobile } from "../../../common/responsive";
import CommissionRatesCard from "./CommissionRatesCard";

// The settings of the platform: the fee for registering an agency (what new
// agencies pay; the ones already registered keep theirs) and the commissions
// on sales. Its admin changes
// it; the users of the app see it and its history, newest first.
const SettingsApp = () => {
  const { t } = useTranslation("app");
  const { user } = useContext(UserContext);
  const isMobile = useIsMobile();
  const [form] = Form.useForm<AgencyFeeForm>();
  const [fee, setFee] = useState<AgencyFee>();
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState<AgencyFeeChange[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const pagination = usePagination(10);

  const isAdmin = user?.role === Roles.AdminApp;

  const loadFee = async () => {
    const response = await agencyFee().get();
    if (response.ok && response.value) {
      setFee(response.value);
      form.setFieldsValue({ amount: response.value.amount, currency: response.value.currency });
    } else if (!response.ok) message.error(response.message);
  };

  const loadHistory = async () => {
    setLoadingHistory(true);
    const response = await agencyFee().history({
      ...pagination.query,
      orderBy: [["from", "desc"]],
    });
    if (response.ok) {
      const page = response.value ?? [];
      setHistory(page);
      pagination.onLoaded(page.length, response.total ?? page.length);
    } else message.error(response.message);
    setLoadingHistory(false);
  };

  const onStart = useEffectEvent(loadFee);
  useEffect(() => {
    onStart();
  }, []);

  const { current: currentPage, pageSize } = pagination;
  const onPage = useEffectEvent(loadHistory);
  useEffect(() => {
    onPage();
  }, [currentPage, pageSize]);

  const save = async (values: AgencyFeeForm) => {
    setSaving(true);
    const response = await agencyFee().update({
      amount: Math.round(values.amount * 100) / 100,
      currency: values.currency.toUpperCase(),
    });
    setSaving(false);
    if (!response.ok) {
      showApiErrors(form, response);
      return;
    }
    setFee(response.value);
    message.success(t("settings.saved"));
    loadHistory();
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("settings.title")}</Typography.Title>
      </div>
      <Card className="m-10" title={t("settings.agencyFee")}>
        <Typography.Paragraph type="secondary">{t("settings.agencyFeeHint")}</Typography.Paragraph>
        {fee && (
          <p className="settings-fee">
            <span className="settings-fee-amount">{formatMoney(fee.amount, fee.currency)}</span>{" "}
            <Typography.Text type="secondary">
              {t("settings.since", { date: dayjs(fee.from).format("YYYY-MM-DD HH:mm") })}
            </Typography.Text>
          </p>
        )}
        {isAdmin && (
          <Form
            layout="vertical"
            form={form}
            onFinish={save}
            className="form-grid"
            requiredMark="optional"
          >
            <Form.Item
              name="amount"
              label={t("settings.amount")}
              rules={[
                { required: true, message: t("settings.introduceAmount") },
                { type: "number", min: 0, message: t("settings.amountMin") },
              ]}
            >
              <InputNumber min={0} precision={2} step={1} />
            </Form.Item>
            <Form.Item
              name="currency"
              label={t("settings.currency")}
              normalize={(v?: string) => v?.toUpperCase()}
              rules={[
                { required: true, message: t("settings.introduceCurrency") },
                { pattern: /^[A-Z]{3}$/, message: t("settings.invalidCurrency") },
              ]}
            >
              <Input maxLength={3} placeholder="USD" />
            </Form.Item>
            <Form.Item className="span-2">
              <Button type="primary" htmlType="submit" loading={saving}>
                {t("settings.save")}
              </Button>
            </Form.Item>
          </Form>
        )}
      </Card>
      <Card className="m-10" title={t("settings.history")}>
        <Table<AgencyFeeChange>
          rowKey="id"
          loading={loadingHistory}
          dataSource={history}
          size={isMobile ? "small" : "middle"}
          scroll={{ x: "max-content" }}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: pagination.onChange,
            pageSizeOptions: PAGE_SIZE_OPTIONS,
            showSizeChanger: !isMobile,
          }}
          columns={[
            {
              title: t("settings.from"),
              key: "from",
              render: (v: AgencyFeeChange) => dayjs(v.from).format("YYYY-MM-DD HH:mm"),
            },
            {
              title: t("settings.amount"),
              key: "amount",
              render: (v: AgencyFeeChange) => formatMoney(v.amount, v.currency),
            },
            { title: t("settings.changedBy"), key: "userId", render: (v: AgencyFeeChange) => v.userId },
          ]}
        />
      </Card>
      <CommissionRatesCard isAdmin={isAdmin} />
    </div>
  );
};

export default SettingsApp;
