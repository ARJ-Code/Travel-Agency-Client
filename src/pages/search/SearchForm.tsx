import { useState } from "react";
import { AutoComplete, Button, Col, DatePicker, Form, Input, InputNumber, Row, Select } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { city } from "../../api/services";
import CountrySelect from "../../common/CountrySelect";

interface SearchFields {
  city?: string;
  country?: string;
  from?: Dayjs;
  to?: Dayjs;
  people?: number;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  type?: string;
  sort?: string;
}

export default function SearchForm({ filters, expanded = false }: {
  filters?: URLSearchParams;
  expanded?: boolean;
}) {
  const { t } = useTranslation("search");
  const navigate = useNavigate();
  const [form] = Form.useForm<SearchFields>();
  const [cities, setCities] = useState<{ value: string }[]>([]);
  const from = Form.useWatch("from", form);
  const minPrice = Form.useWatch("minPrice", form);
  const initial = Object.fromEntries(filters ?? []);
  const initialValues = {
    ...initial,
    from: initial.from ? dayjs(initial.from) : undefined,
    to: initial.to ? dayjs(initial.to) : undefined,
    people: initial.people ? Number(initial.people) : undefined,
    minPrice: initial.minPrice ? Number(initial.minPrice) : undefined,
    maxPrice: initial.maxPrice ? Number(initial.maxPrice) : undefined,
  };
  const submit = (values: SearchFields) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
      if (value == null || value === "") continue;
      params.set(key, dayjs.isDayjs(value) ? value.format("YYYY-MM-DD") : String(value).trim());
    }
    navigate(`/search?${params}`);
  };
  const searchCities = async (value: string) => {
    if (!value.trim()) return setCities([]);
    const response = await city().get({ top: 20, select: ["name"], filter: { name: { contains: value } } });
    if (response.ok) setCities([...new Set(response.value?.map(x => x.name) ?? [])].map(name => ({ value: name })));
  };
  const options = (values: string[]) => values.map(value => ({ value, label: t(value) }));
  const column = expanded ? { xs: 24, sm: 12, lg: 6 } : { xs: 24, sm: 12, lg: 5 };

  return (
    <Form form={form} className="product-filters" layout="vertical" onFinish={submit} initialValues={initialValues}>
      <Row gutter={[16, 8]} align="bottom">
        <Col {...column}><Form.Item label={t("city")} name="city">
          <AutoComplete options={cities} onSearch={searchCities} allowClear />
        </Form.Item></Col>
        <Col {...column}><Form.Item label={t("from")} name="from">
          <DatePicker format="YYYY-MM-DD" style={{ width: "100%" }} />
        </Form.Item></Col>
        <Col {...column}><Form.Item label={t("to")} name="to">
          <DatePicker format="YYYY-MM-DD" minDate={from} style={{ width: "100%" }} />
        </Form.Item></Col>
        <Col {...column}><Form.Item label={t("people")} name="people">
          <InputNumber min={1} precision={0} style={{ width: "100%" }} />
        </Form.Item></Col>
        {expanded && <>
          <Col {...column}><Form.Item label={t("country")} name="country"><CountrySelect allowClear style={{ width: "100%" }} /></Form.Item></Col>
          <Col {...column}><Form.Item label={t("q")} name="q"><Input allowClear /></Form.Item></Col>
          <Col {...column}><Form.Item label={t("minPrice")} name="minPrice"><InputNumber min={0} precision={2} style={{ width: "100%" }} /></Form.Item></Col>
          <Col {...column}><Form.Item label={t("maxPrice")} name="maxPrice"><InputNumber min={minPrice ?? 0} precision={2} style={{ width: "100%" }} /></Form.Item></Col>
          <Col {...column}><Form.Item label={t("type")} name="type"><Select allowClear options={options(["hotel", "flight", "excursion", "package"])} /></Form.Item></Col>
          <Col {...column}><Form.Item label={t("sort")} name="sort"><Select allowClear options={options(["price", "startDate", "popularity"])} /></Form.Item></Col>
        </>}
        <Col {...column}><Form.Item>
          <Button block htmlType="submit" type="primary" icon={<SearchOutlined aria-hidden="true" />}>{t("submit")}</Button>
        </Form.Item></Col>
      </Row>
    </Form>
  );
}
