import { useContext, useEffect, useState, useEffectEvent } from "react";
import { useSearchParams } from "react-router";
import { message } from "antd";
import dayjs from "dayjs";
import { ApiResponse, PageQuery } from "../types/api";
import { Filter } from "../types/odata";
import { isGuid } from "./functions";
import { usePagination } from "./pagination";
import { reactionLogic } from "./offers/reactions";
import { UserContext } from "../context/UserContext";
import { Offer, ReactionState } from "../types/offers";

// a date of the url: an ISO instant, or the milliseconds of older links
export const dateParam = (params: URLSearchParams, key: string) => {
  const value = params.get(key);
  if (!value) return undefined;

  const date = dayjs(/^\d+$/.test(value) ? Number(value) : value);
  return date.isValid() ? date.toDate() : undefined;
};

// The filters of FilterSearch, read from the url: the search on the name, the
// dates (start, end) and the price (minPrice, maxPrice) of offers.
export const searchParamsFilters = (
  params: URLSearchParams,
  { dates = false, price = false } = {}
): Filter[] => {
  const filters: Filter[] = [];

  const search = params.get("search");
  if (search) filters.push({ name: { contains: search } });

  const start = dateParam(params, "start");
  const end = dateParam(params, "end");
  if (dates && start && end)
    // the offers without dates can be booked any day
    filters.push({
      or: [
        { and: [{ startDate: { ge: start } }, { endDate: { le: end } }] },
        { startDate: { eq: null } },
      ],
    });

  const minPrice = Number(params.get("minPrice"));
  const maxPrice = Number(params.get("maxPrice"));
  if (price && minPrice > 0 && maxPrice > 0)
    filters.push({ and: [{ price: { ge: minPrice } }, { price: { le: maxPrice } }] });

  return filters;
};

// the filter of a param that holds the id of a related entity (?hotel=...)
export const idParamFilter = (
  params: URLSearchParams,
  param: string,
  field: string
): Filter[] => {
  const id = params.get(param);
  return id && isGuid(id)
    ? [{ [field]: { id: { eq: { type: "guid", value: id } } } }]
    : [];
};

// the offers of an agency (?agency=..., from its public page)
export const agencyParamFilter = (params: URLSearchParams): Filter[] => {
  const id = params.get("agency");
  return id && isGuid(id) ? [{ agencyId: { eq: { type: "guid", value: id } } }] : [];
};

// The state of a page of the public catalog: the filters are in the url and
// changing them goes back to the first page. fetchPage asks the API for a page
// with the current params.
export function useCatalog<T>(
  fetchPage: (params: URLSearchParams, page: PageQuery) => Promise<ApiResponse<T[]>>
) {
  const [searchParams] = useSearchParams();
  const pagination = usePagination(10, searchParams.toString());
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = async () => {
    setLoading(true);
    const response = await fetchPage(searchParams, pagination.query);

    if (response.ok) {
      const page = response.value ?? [];
      setData(page);
      pagination.onLoaded(page.length, response.total ?? page.length);
    } else message.error(response.message);

    setLoading(false);
  };

  // not pagination.current in the deps: the linter takes .current for a ref
  const { current: currentPage, pageSize } = pagination;
  const onQueryChange = useEffectEvent(reload);
  useEffect(() => {
    onQueryChange();
  }, [searchParams, currentPage, pageSize]);

  return {
    data,
    setData,
    loading,
    setLoading,
    reload,
    // for ShowEntities
    pagination: {
      current: pagination.current,
      pageSize: pagination.pageSize,
      total: pagination.total,
      onChange: pagination.onChange,
    },
  };
}

// like or dislike an offer of the catalog, updating it in place
export function useReactions<T extends Offer>(setData: (update: (data: T[]) => T[]) => void) {
  const { user } = useContext(UserContext);

  return (offer: T, reactionState: ReactionState) =>
    reactionLogic(
      offer,
      (changed) =>
        setData((data) =>
          data.map((x) => (x.id === changed.id ? (changed as T) : x))
        ),
      user,
      reactionState
    );
}
