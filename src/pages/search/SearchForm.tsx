import { useState } from "react";
import { Button, Form, Input, Select } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import CountrySelect from "../../common/CountrySelect";

export default function SearchForm({ filters, expanded = false }: {
  filters?: URLSearchParams;
  expanded?: boolean;
}) {
  const { t } = useTranslation("search");
  const navigate = useNavigate();
  const [from, setFrom] = useState(filters?.get("from") ?? "");
  const [minPrice, setMinPrice] = useState(filters?.get("minPrice") ?? "");
  const submit = (values: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values))
      if (value?.trim()) params.set(key, value.trim());
    navigate(`/search?${params}`);
  };
  const options = (values: string[]) => values.map(value => ({ value, label: t(value) }));
  return (
    <Form className="product-filters" layout="vertical" onFinish={submit}
      initialValues={Object.fromEntries(filters ?? [])}>
      <Form.Item label={t("city")} name="city"><Input allowClear /></Form.Item>
      <Form.Item label={t("from")} name="from"><Input type="date" onChange={e => setFrom(e.target.value)} /></Form.Item>
      <Form.Item label={t("to")} name="to"><Input type="date" min={from} /></Form.Item>
      <Form.Item label={t("people")} name="people"><Input type="number" min="1" step="1" /></Form.Item>
      {expanded && <>
        <Form.Item label={t("country")} name="country"><CountrySelect allowClear /></Form.Item>
        <Form.Item label={t("q")} name="q"><Input allowClear /></Form.Item>
        <Form.Item label={t("minPrice")} name="minPrice"><Input type="number" min="0" step="0.01" onChange={e => setMinPrice(e.target.value)} /></Form.Item>
        <Form.Item label={t("maxPrice")} name="maxPrice"><Input type="number" min={minPrice || "0"} step="0.01" /></Form.Item>
        <Form.Item label={t("type")} name="type"><Select allowClear options={options(["hotel","flight","excursion","package"])} /></Form.Item>
        <Form.Item label={t("sort")} name="sort"><Select allowClear options={options(["price","startDate","popularity"])} /></Form.Item>
      </>}
      <Button htmlType="submit" type="primary" icon={<SearchOutlined aria-hidden="true" />}>{t("submit")}</Button>
    </Form>
  );
}
