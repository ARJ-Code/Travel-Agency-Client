import { useEffect, useState } from "react";
import { Alert, Button, Form, Input, InputNumber, Radio, Select } from "antd";
import {
  CompassOutlined,
  CloseCircleOutlined,
  DislikeFilled,
  EyeOutlined,
  FilterOutlined,
  GiftOutlined,
  HomeOutlined,
  LikeFilled,
  SendOutlined,
  ShopOutlined,
  TagFilled,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { searchProducts } from "../../api/search";
import AddToCart from "../../common/AddToCart";
import CardAction from "../../common/CardAction";
import CountrySelect from "../../common/CountrySelect";
import OfferFooterImage from "../../common/OfferFooterImage";
import ShowEntities from "../../common/ShowEntities";
import { MiniEntity } from "../../common/Showcase";
import SlideCard from "../../common/SlideCard";
import { PAGE_SIZE_OPTIONS } from "../../common/pagination";
import { ApiResponse } from "../../types/api";
import { SearchResult } from "../../types/search";
import SearchBar from "./SearchBar";
import SearchDetail from "./SearchDetail";
import { SearchFields, toFields, toQuery } from "./searchQuery";

const types = ["hotel", "flight", "excursion", "package"] as const;
const sorts = ["price", "startDate", "popularity"] as const;
const typeIcons = {
  hotel: <HomeOutlined />,
  flight: <SendOutlined />,
  excursion: <CompassOutlined />,
  package: <GiftOutlined />,
};

const positive = (value: string | null, fallback: number) => {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : fallback;
};

// /search: the bar of the landing on top, the rest of the filters on the
// side, and the results as the passes of the catalog, paginated in the server
export default function SearchResults() {
  const { t } = useTranslation("search");
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [form] = Form.useForm<SearchFields>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState<SearchResult>();
  const page = positive(params.get("page"), 1);
  const size = PAGE_SIZE_OPTIONS.includes(positive(params.get("size"), 0))
    ? positive(params.get("size"), 0)
    : PAGE_SIZE_OPTIONS[0];
  const key = params.toString();
  const [loaded, setLoaded] = useState<{ key: string; response: ApiResponse<SearchResult[]> }>();

  useEffect(() => {
    let current = true;
    const filters = new URLSearchParams(key);
    filters.delete("size");
    searchProducts(filters, page, size).then((response) => {
      if (current) setLoaded({ key, response });
    });
    return () => {
      current = false;
    };
  }, [key, page, size]);

  // a new search starts again from the first page
  const submit = (values: SearchFields) => {
    const query = toQuery(values);
    if (params.get("size")) query.set("size", params.get("size")!);
    setFiltersOpen(false);
    setParams(query);
  };
  const clear = () => {
    // resetFields would bring back the search the page opened with
    const { city, dates, people } = form.getFieldsValue();
    const kept = { ...toFields(new URLSearchParams()), city, dates, people };
    form.setFieldsValue(kept);
    setParams(toQuery(kept));
  };

  // everything: where, when, who, the filters and the order
  const searching = [...params.keys()].some((name) => name !== "page" && name !== "size");
  const clearAll = () => {
    form.setFieldsValue(toFields(new URLSearchParams()));
    setParams(new URLSearchParams());
  };

  const response = loaded?.key === key ? loaded.response : undefined;
  const results = response?.ok ? response.value ?? [] : [];

  return (
    <Form
      key={key}
      form={form}
      className="search-page"
      layout="vertical"
      requiredMark={false}
      initialValues={toFields(params)}
      onFinish={submit}
    >
      <header className="search-page-top">
        <div className="search-page-heading">
          <h1 className="search-page-title">{t("title")}</h1>
          {searching && (
            <Button type="text" icon={<CloseCircleOutlined />} onClick={clearAll}>
              {t("clearAll")}
            </Button>
          )}
        </div>
        <SearchBar />
      </header>

      <div className="search-page-body">
        <aside className={`search-filters ${filtersOpen ? "is-open" : ""}`} aria-label={t("filters")}>
          <h2 className="search-filters-title">{t("filters")}</h2>
          <Form.Item label={t("type")} name="type">
            <Radio.Group
              className="search-filters-types"
              onChange={() => form.submit()}
              options={[
                { value: "", label: t("all") },
                ...types.map((type) => ({
                  value: type,
                  label: (
                    <span className="search-filters-type">
                      {typeIcons[type]} {t(type)}
                    </span>
                  ),
                })),
              ]}
            />
          </Form.Item>
          <span className="search-filters-label">{t("price")}</span>
          <div className="search-filters-price">
            <Form.Item name="minPrice">
              <InputNumber aria-label={t("minPrice")} min={0} precision={2} placeholder={t("min")} style={{ width: "100%" }} />
            </Form.Item>
            <span aria-hidden="true">–</span>
            <Form.Item
              name="maxPrice"
              dependencies={["minPrice"]}
              rules={[
                ({ getFieldValue }) => ({
                  validator: (_, value?: number) =>
                    value == null || getFieldValue("minPrice") == null || value >= getFieldValue("minPrice")
                      ? Promise.resolve()
                      : Promise.reject(new Error(t("priceOrder"))),
                }),
              ]}
            >
              <InputNumber aria-label={t("maxPrice")} min={0} precision={2} placeholder={t("max")} style={{ width: "100%" }} />
            </Form.Item>
          </div>
          <Form.Item label={t("country")} name="country">
            <CountrySelect allowClear placeholder={t("anyCountry")} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label={t("q")} name="q">
            <Input allowClear placeholder={t("qPlaceholder")} />
          </Form.Item>
          <div className="search-filters-actions">
            <Button htmlType="submit" type="primary" block>
              {t("apply")}
            </Button>
            <Button type="text" block onClick={clear}>
              {t("clear")}
            </Button>
          </div>
        </aside>

        <section className="search-page-results" aria-live="polite">
          <div className="search-results-toolbar">
            <span className="search-results-count">
              {response?.ok ? t("results", { count: response.total ?? results.length }) : " "}
            </span>
            <Button
              className="search-filters-toggle"
              icon={<FilterOutlined />}
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
            >
              {t("filters")}
            </Button>
            <Form.Item className="search-results-sort" label={t("sort")} name="sort">
              <Select
                onChange={() => form.submit()}
                options={sorts.map((value) => ({ value, label: t(`sorts.${value}`) }))}
                popupMatchSelectWidth={false}
              />
            </Form.Item>
          </div>

          {response && !response.ok ? (
            <Alert type="error" showIcon title={response.message} />
          ) : (
            <ShowEntities<SearchResult>
              loading={!response}
              data={results}
              pagination={{
                current: page,
                pageSize: size,
                total: response?.total ?? 0,
                onChange: (next, nextSize) => {
                  const query = new URLSearchParams(params);
                  query.set("page", String(nextSize === size ? next : 1));
                  if (nextSize !== PAGE_SIZE_OPTIONS[0]) query.set("size", String(nextSize));
                  else query.delete("size");
                  setParams(query);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                },
              }}
              convert={(item) => ({
                title: item.name,
                image: { id: item.id, name: item.name, url: item.imageUrl ?? "" },
                description: item.description,
                footerImage: (
                  <OfferFooterImage
                    price={item.price}
                    currency={item.currency}
                    dates={item}
                    reserveBtn={
                      <AddToCart
                        item={{
                          ...item,
                          image: item.imageUrl ?? undefined,
                          isSingleOffer: item.type !== "package",
                          availability: item.availablePlaces,
                        }}
                      />
                    }
                  />
                ),
              })}
              content={(item) => (
                <SlideCard
                  data={[
                    <MiniEntity title={t(item.type)} icon={typeIcons[item.type]} />,
                    <MiniEntity
                      kind={t("agency")}
                      title={item.agencyName}
                      icon={<ShopOutlined />}
                      onClick={() => navigate(`/agencies/${item.agencyId}`)}
                    />,
                  ]}
                />
              )}
              actions={(item) => [
                <CardAction
                  icon={<EyeOutlined />}
                  label={t("details")}
                  onClick={() => setSelected(item)}
                  primary
                />,
                <CardAction icon={<TagFilled />} label={t("left", { count: item.availablePlaces })} />,
                <CardAction icon={<LikeFilled />} label={item.likes} />,
                <CardAction icon={<DislikeFilled />} label={item.dislikes} />,
              ]}
            />
          )}
        </section>
      </div>
      {selected && <SearchDetail key={selected.id} item={selected} onClose={() => setSelected(undefined)} />}
    </Form>
  );
}
