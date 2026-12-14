import { FC, useEffect, useRef, useState } from "react";
import { message, Select, SelectProps, Spin } from "antd";
import { DefaultOptionType } from "antd/es/select";
import { Filter, QueryOptions } from "odata-query";
import { ApiResponse } from "../types/api";

// how many options a search brings; the API gives at most 100
const OPTIONS_PAGE = 20;

// the options whose label contains search or, with ids, those elements
export type FetchOptions = (
  search: string,
  ids?: string[]
) => Promise<DefaultOptionType[]>;

export interface RemoteSelectProps
  extends Omit<SelectProps, "options" | "onSearch" | "filterOption"> {
  fetchOptions: FetchOptions;
}

const merge = (a: DefaultOptionType[], b: DefaultOptionType[]) => {
  const values = new Set(a.map((x) => x.value));
  return a.concat(b.filter((x) => !values.has(x.value)));
};

// A Select over a catalog that may have more than a page: it searches in the
// server (with $filter) while the user types, instead of loading everything.
// The values it has no option for (a form being edited) are fetched by id, so
// they show their label and not the id.
const RemoteSelect: FC<RemoteSelectProps> = ({
  fetchOptions,
  onChange,
  value,
  ...props
}) => {
  const [options, setOptions] = useState<DefaultOptionType[]>([]);
  // the options chosen, kept when a new search no longer brings them
  const [selected, setSelected] = useState<DefaultOptionType[]>([]);
  const [loading, setLoading] = useState(false);

  const timer = useRef<number | undefined>(undefined);
  const lastRequest = useRef(0);

  const search = (text: string) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      async () => {
        const request = ++lastRequest.current;
        setLoading(true);
        const result = await fetchOptions(text);
        // an older search that answers late is ignored
        if (request === lastRequest.current) {
          setOptions(result);
          setLoading(false);
        }
      },
      text ? 300 : 0
    );
  };

  useEffect(() => {
    search("");
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const known = merge(options, selected);

  useEffect(() => {
    const values: unknown[] =
      value === undefined || value === null
        ? []
        : Array.isArray(value)
        ? value
        : [value];
    const knownValues = new Set(known.map((x) => x.value));
    const missing = values.filter(
      (x): x is string => typeof x === "string" && !knownValues.has(x)
    );

    if (missing.length > 0)
      fetchOptions("", missing).then((found) =>
        setSelected((prev) => merge(prev, found))
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(value)]);

  return (
    <Select
      showSearch
      filterOption={false}
      onSearch={search}
      loading={loading}
      notFoundContent={loading ? <Spin size="small" /> : undefined}
      options={known}
      value={value}
      onChange={(newValue, option) => {
        const chosen = (Array.isArray(option) ? option : [option]).filter(
          (x): x is DefaultOptionType => !!x
        );
        setSelected((prev) => merge(chosen, prev));
        onChange?.(newValue, option);
      }}
      {...props}
    />
  );
};

export default RemoteSelect;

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
