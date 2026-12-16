import { apiOdataNoToken } from "../api/fetch";
import { currentLanguage } from "../i18n";
import { Country } from "../types/api";

// The countries of the API (ISO 3166-1, read once): cities and agencies have
// a country and people a nationality by its code (CU), never as free text.
let countries: Promise<Country[]> | undefined;

export const loadCountries = (): Promise<Country[]> => {
  countries ??= apiOdataNoToken<Country>("country", { select: ["code"], top: 300 }).then((response) => {
    // a failed read is asked again the next time
    if (!response.ok || !response.value?.length) countries = undefined;
    return response.value ?? [];
  });
  return countries;
};

const names = new Map<string, Intl.DisplayNames>();

// The name of a country by its code in the language of the app. The browser
// has the names of CLDR, the same source as the catalog of the API, so no
// request is needed to show one (and it works outside components).
export const countryName = (code?: string | null): string => {
  if (!code) return "";
  const language = currentLanguage();
  try {
    if (!names.has(language)) names.set(language, new Intl.DisplayNames([language], { type: "region" }));
    return names.get(language)!.of(code) ?? code;
  } catch {
    return code;
  }
};
