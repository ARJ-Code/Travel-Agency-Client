import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import { CameraOutlined, CheckCircleOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { tickets } from "../../../api/reserves";
import { TicketCheck } from "../../../types/payments";
import ReserveStatusTag from "../../../common/payments/ReserveStatusTag";
import QrScanner from "./QrScanner";
import { canScan } from "./barcode";

const format = "DD MMM YYYY, HH:mm";

// Every user of an agency checks the tickets of its reserves: reading their QR
// with the camera (where the browser can) or pasting the code, it shows whether
// the ticket is valid, its package, date and people, and checks the people in
// (a ticket is used once).
const CheckTicket = () => {
  const { t } = useTranslation("payments");
  const [form] = Form.useForm<{ token: string }>();
  const [scanning, setScanning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<TicketCheck>();
  const [error, setError] = useState<string>();
  const [token, setToken] = useState<string>();

  const check = async (value: string, checkIn: boolean) => {
    setChecking(true);
    setError(undefined);
    const response = await tickets().check({ token: value, checkIn });
    setChecking(false);
    if (!response.ok || !response.value) {
      setResult(undefined);
      setError(response.message);
      return;
    }
    setResult(response.value);
    setToken(value);
    if (checkIn && response.value.valid) message.success(t("check.checkedIn"));
  };

  const onDetected = (value: string) => {
    setScanning(false);
    form.setFieldsValue({ token: value });
    check(value, false);
  };

  return (
    <div className="m-5">
      <div className="app-header">
        <Typography.Title>{t("check.title")}</Typography.Title>
      </div>
      <Card className="m-10">
        <Typography.Paragraph type="secondary">{t("check.hint")}</Typography.Paragraph>
        {canScan() && (
          <div className="mb-5">
            <Button icon={<CameraOutlined />} onClick={() => setScanning((x) => !x)}>
              {scanning ? t("check.stopScan") : t("check.scan")}
            </Button>
            {scanning && (
              <div className="qr-scanner">
                <QrScanner onDetected={onDetected} />
              </div>
            )}
          </div>
        )}
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => check(values.token.trim(), false)}
        >
          <Form.Item
            name="token"
            label={t("check.token")}
            rules={[{ required: true, whitespace: true, message: t("check.tokenRequired") }]}
          >
            <Input.TextArea rows={3} placeholder={t("check.tokenPlaceholder")} />
          </Form.Item>
          <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={checking}>
            {t("check.check")}
          </Button>
        </Form>
      </Card>

      {error && <Alert className="m-10" type="error" showIcon title={error} />}

      {result && (
        <Card
          className="m-10"
          title={
            <Space wrap>
              {result.valid ? (
                <Tag color="green">{t("check.valid")}</Tag>
              ) : (
                <Tag color="red">{t("check.invalid")}</Tag>
              )}
              {result.package}
            </Space>
          }
          extra={
            result.valid &&
            !result.checkedInAt && (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                loading={checking}
                onClick={() => check(token!, true)}
              >
                {t("check.checkIn")}
              </Button>
            )
          }
        >
          {result.reason && <Alert type="warning" showIcon title={result.reason} className="mb-5" />}
          <Descriptions size="small" column={1}>
            <Descriptions.Item label={t("check.status")}>
              <ReserveStatusTag status={result.status} />
            </Descriptions.Item>
            {result.startsAt && (
              <Descriptions.Item label={t("check.startsAt")}>
                {dayjs(result.startsAt).format(format)}
              </Descriptions.Item>
            )}
            <Descriptions.Item label={t("check.people")}>
              {result.people.join(", ")}
            </Descriptions.Item>
            <Descriptions.Item label={t("check.checkedInAt")}>
              {result.checkedInAt ? dayjs(result.checkedInAt).format(format) : t("check.notYet")}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}
    </div>
  );
};

export default CheckTicket;
