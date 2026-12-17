import { useEffect, useState } from "react";
import { Alert, Card, Empty, Pagination, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";
import dayjs from "dayjs";
import { searchProducts } from "../../api/search";
import AddToCart from "../../common/AddToCart";
import { formatMoney } from "../../common/format";
import { ApiResponse } from "../../types/api";
import { SearchResult } from "../../types/search";
import SearchForm from "./SearchForm";

const pageSize = 12;

export default function SearchResults() {
  const { t } = useTranslation("search");
  const [params, setParams] = useSearchParams();
  const requested = Number(params.get("page"));
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  const key = params.toString();
  const [loaded, setLoaded] = useState<{ key: string; response: ApiResponse<SearchResult[]> }>();

  useEffect(() => {
    let current = true;
    searchProducts(new URLSearchParams(key), page, pageSize).then(response => {
      if (current) setLoaded({ key, response });
    });
    return () => { current = false; };
  }, [key, page]);

  const response = loaded?.key === key ? loaded.response : undefined;
  return (
    <section className="product-search">
      <h1>{t("title")}</h1>
      <SearchForm key={key} filters={params} expanded />
      {!response ? <Spin /> : !response.ok ? <Alert type="error" title={response.message} /> : <>
        {!response.value?.length && <Empty description={t("empty")} />}
        <div className="product-results">
          {response.value?.map(item => (
            <Card key={item.id} cover={item.imageUrl && <img alt="" src={item.imageUrl} />}>
              <small>{t(item.type)}</small>
              <h2>{item.name}</h2>
              <Link to={`/agencies/${item.agencyId}`}>{item.agencyName}</Link>
              <p>{item.description}</p>
              <p>{item.startDate && item.endDate ? [item.startDate, item.endDate].map(d => dayjs(d).format("YYYY-MM-DD")).join(" – ") : t("open")}</p>
              <strong>{formatMoney(item.price, item.currency)}</strong>
              <p>{t("places", { count: item.availablePlaces })}</p>
              <small>{t("reactions", { likes: item.likes, dislikes: item.dislikes })}</small>
              <AddToCart item={{ ...item, image: item.imageUrl ?? undefined,
                isSingleOffer: item.type !== "package", availability: item.availablePlaces }} />
            </Card>
          ))}
        </div>
        <Pagination current={page} pageSize={pageSize} total={response.total}
          hideOnSinglePage showSizeChanger={false}
          onChange={next => { const query = new URLSearchParams(params); query.set("page", String(next)); setParams(query); }} />
      </>}
    </section>
  );
}
