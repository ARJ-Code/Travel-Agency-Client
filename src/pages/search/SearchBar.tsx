import { useState } from "react";
import { AutoComplete, Button, DatePicker, Form, InputNumber } from "antd";
import { EnvironmentOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { city } from "../../api/services";

// Where, when and how many: the bar of the search, on the landing and on top
// of the results. Only the fields; the form is the caller's.
export default function SearchBar() {
  const { t } = useTranslation("search");
  const [cities, setCities] = useState<{ value: string }[]>([]);

  const searchCities = async (value: string) => {
    if (!value.trim()) return setCities([]);
    const response = await city().get({ top: 20, select: ["name"], filter: { name: { contains: value } } });
    if (response.ok) setCities([...new Set(response.value?.map((x) => x.name) ?? [])].map((name) => ({ value: name })));
  };

  return (
    <div className="search-bar">
      <Form.Item className="search-bar-field search-bar-where" label={t("city")} name="city">
        <AutoComplete
          options={cities}
          onSearch={searchCities}
          allowClear
          variant="borderless"
          placeholder={t("cityPlaceholder")}
          prefix={<EnvironmentOutlined aria-hidden="true" />}
        />
      </Form.Item>
      <Form.Item className="search-bar-field search-bar-when" label={t("dates")} name="dates">
        <DatePicker.RangePicker
          variant="borderless"
          format="D MMM YYYY"
          allowEmpty={[true, true]}
          disabledDate={(date) => date.isBefore(dayjs(), "day")}
          placeholder={[t("from"), t("to")]}
          style={{ width: "100%" }}
        />
      </Form.Item>
      <Form.Item className="search-bar-field search-bar-who" label={t("people")} name="people">
        <InputNumber min={1} max={99} precision={0} variant="borderless" placeholder="1" style={{ width: "100%" }} />
      </Form.Item>
      <Button
        className="search-bar-submit"
        htmlType="submit"
        type="primary"
        size="large"
        icon={<SearchOutlined aria-hidden="true" />}
      >
        {t("submit")}
      </Button>
    </div>
  );
}
