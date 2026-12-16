import { FC, useEffect, useMemo, useState } from "react";
import { Select, SelectProps } from "antd";
import { useTranslation } from "react-i18next";
import { countryName, loadCountries } from "./countries";

// without accents nor case, to search "mexico" and find México
const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// A select of the countries by their name in the language of the app, sorted
// and searchable; its value is the code.
const CountrySelect: FC<Omit<SelectProps<string>, "options" | "showSearch">> = (props) => {
  const [codes, setCodes] = useState<string[]>([]);

  useEffect(() => {
    let current = true;
    loadCountries().then((list) => current && setCodes(list.map((c) => c.code)));
    return () => {
      current = false;
    };
  }, []);

  // re-rendered (and re-sorted) when the language changes
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "en";
  const options = useMemo(
    () =>
      codes
        .map((code) => ({ value: code, label: countryName(code) }))
        .sort((a, b) => a.label.localeCompare(b.label, language)),
    [codes, language]
  );

  return (
    <Select<string>
      {...props}
      options={options}
      showSearch={{
        filterOption: (input, option) => plain(String(option?.label ?? "")).includes(plain(input)),
      }}
    />
  );
};

export default CountrySelect;
