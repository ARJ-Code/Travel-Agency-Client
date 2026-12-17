import dayjs from "dayjs";
import { apiNoToken } from "./fetch";
import { SearchResult } from "../types/search";

export const searchProducts = (filters: URLSearchParams, page: number, size: number) => {
  const query = new URLSearchParams(filters);
  query.delete("page");
  for (const key of ["from", "to"]) {
    const value = query.get(key);
    if (value && dayjs(value).isValid()) {
      const date = dayjs(value);
      query.set(key, (key === "from" ? date.startOf("day") : date.endOf("day")).toISOString());
    }
  }
  query.set("$skip", String((page - 1) * size));
  query.set("$top", String(size));
  query.set("$count", "true");
  return apiNoToken<unknown, SearchResult[]>(`search?${query}`, {});
};
