import { FC, useEffect, useRef, useState, useEffectEvent } from "react";
import { Select, SelectProps, Spin } from "antd";
import { DefaultOptionType } from "antd/es/select";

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

  const searchFirst = useEffectEvent(() => search(""));
  useEffect(() => {
    searchFirst();
    return () => window.clearTimeout(timer.current);
  }, []);

  const known = merge(options, selected);

  const resolveLabels = useEffectEvent(() => {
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
  });
  // the same values in a new array are not a change
  const valueKey = JSON.stringify(value);
  useEffect(() => {
    resolveLabels();
  }, [valueKey]);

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
