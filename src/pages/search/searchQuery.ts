import dayjs, { Dayjs } from "dayjs";

export interface SearchFields {
  city?: string;
  country?: string;
  dates?: [Dayjs | null, Dayjs | null] | null;
  people?: number;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  type?: string;
  sort?: string;
}

// the filters of the URL as the values of the form
export const toFields = (filters: URLSearchParams): SearchFields => {
  const number = (key: string) => (filters.get(key) ? Number(filters.get(key)) : undefined);
  const date = (key: string) => (filters.get(key) ? dayjs(filters.get(key)) : null);
  const from = date("from");
  const to = date("to");
  return {
    city: filters.get("city") ?? undefined,
    country: filters.get("country") ?? undefined,
    q: filters.get("q") ?? undefined,
    type: filters.get("type") ?? "",
    sort: filters.get("sort") ?? "price",
    dates: from || to ? [from, to] : null,
    people: number("people"),
    minPrice: number("minPrice"),
    maxPrice: number("maxPrice"),
  };
};

// and back: the query of /search, without the empty filters nor the default ones
export const toQuery = ({ dates, ...values }: SearchFields) => {
  const params = new URLSearchParams();
  const [from, to] = dates ?? [];
  if (from) params.set("from", from.format("YYYY-MM-DD"));
  if (to) params.set("to", to.format("YYYY-MM-DD"));
  for (const [key, value] of Object.entries(values)) {
    if (value == null || String(value).trim() === "") continue;
    if (key === "sort" && value === "price") continue;
    params.set(key, String(value).trim());
  }
  return params;
};
