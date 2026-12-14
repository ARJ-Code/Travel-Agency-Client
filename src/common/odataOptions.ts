import { message } from "antd";
import { QueryOptions } from "odata-query";
import { ApiResponse } from "../types/api";
import { Filter } from "../types/odata";
import { FetchOptions } from "./RemoteSelect";

// how many options a search brings; the API gives at most 100
const OPTIONS_PAGE = 20;

// fetchOptions for an OData list of the API: the first OPTIONS_PAGE elements
// whose searchField contains the text, within filter.
export function odataOptions<T extends { id: string }>(
  get: (query: Partial<QueryOptions<T>>) => Promise<ApiResponse<T[]>>,
  {
    label,
    select,
    expand,
    filter,
    searchField = "name",
  }: {
    label: (value: T) => string;
    select: string[];
    expand?: QueryOptions<T>["expand"];
    filter?: Filter;
    searchField?: string;
  }
): FetchOptions {
  return async (search: string, ids?: string[]) => {
    const filters: Filter[] = [];
    if (ids)
      filters.push({
        or: ids.map((id) => ({ id: { eq: { type: "guid", value: id } } })),
      });
    else {
      if (filter) filters.push(filter);
      if (search) filters.push({ [searchField]: { contains: search } });
    }

    const result = await get({
      select: select as QueryOptions<T>["select"],
      expand,
      filter: { and: filters },
      top: ids ? Math.min(ids.length, 100) : OPTIONS_PAGE,
    });

    if (!result.ok) {
      message.error(result.message);
      return [];
    }

    return (result.value ?? []).map((x) => ({
      key: x.id,
      value: x.id,
      label: label(x),
    }));
  };
}
