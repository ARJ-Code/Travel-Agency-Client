import { useState } from "react";
import { Button, DatePicker, Form, InputNumber } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import FormModal from "../../common/FormModal";
import { ApiResponse } from "../../types/api";
import { Offer, RepublishRequest } from "../../types/offers";
import { Package } from "../../types/packages";
import { dateFormat, endDateRule } from "./offers/offerRules";

interface Props {
  product: Offer | Package;
  disabled: boolean;
  save: (id: string, values: RepublishRequest) => Promise<ApiResponse<unknown>>;
  onSuccess: () => void;
}

interface Fields {
  startDate: Dayjs;
  endDate?: Dayjs;
  price?: number;
  availability?: number;
}

export default function RepublishAction({ product, disabled, save, onSuccess }: Props) {
  const { t } = useTranslation("agency");
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<Fields>();
  const [start, setStart] = useState<Dayjs | null>(null);
  const bundle = "hotelOffers" in product;
  const offers = bundle
    ? [...product.hotelOffers, ...product.flightOffers, ...product.excursionOffers]
    : [product];
  if (!offers.length || offers.some(o => !o.startDate || !o.endDate)) return null;
  const earliest = Math.min(...offers.map(o => Date.parse(o.startDate!)));
  const offset = start ? start.valueOf() - earliest : 0;
  return <>
    <Button type="link" disabled={disabled} onClick={() => setOpen(true)}>{t("republish")}</Button>
    {open && <FormModal open title={product.name} form={form} okText={t("republish")}
      onCancel={() => { form.resetFields(); setStart(null); setOpen(false); }}
      onFinish={async values => {
        const response = await save(product.id, {
          startDate: values.startDate.toISOString(),
          ...(bundle ? {} : {
            endDate: values.endDate!.toISOString(),
            availability: values.availability ?? undefined,
            price: values.price ?? undefined,
          }),
        });
        if (response.ok) { form.resetFields(); setStart(null); setOpen(false); onSuccess(); }
        return response;
      }}>
      <Form.Item name="startDate" label={t("offerDates.startDate")} rules={[{ required: true }]}>
        <DatePicker showTime format={dateFormat} onChange={setStart} disabledDate={date => date.isBefore(dayjs(), "day")} />
      </Form.Item>
      {!bundle && <>
        <Form.Item name="endDate" label={t("offerDates.endDate")} dependencies={["startDate"]} rules={[{ required: true }, endDateRule]}>
          <DatePicker showTime format={dateFormat} disabledDate={date => date.isBefore(start ?? dayjs(), "day")} />
        </Form.Item>
        <Form.Item name="price" label={t("offerForm.price")}><InputNumber min={0.01} precision={2} placeholder={String(product.price)} /></Form.Item>
        <Form.Item name="availability" label={t("offerForm.availability")}><InputNumber min={1} precision={0} placeholder={String(product.availability)} /></Form.Item>
      </>}
      {bundle && start && <section className="span-2">
        <strong>{t("republishPreview")}</strong>
        <ul>{offers.map(offer => <li key={offer.id}>{offer.name} · {dayjs(Date.parse(offer.startDate!) + offset).format(dateFormat)} – {dayjs(Date.parse(offer.endDate!) + offset).format(dateFormat)}</li>)}</ul>
      </section>}
    </FormModal>}
  </>;
}
