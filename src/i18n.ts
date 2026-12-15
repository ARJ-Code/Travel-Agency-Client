import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import dayjs from "dayjs";
import "dayjs/locale/es";

// The client in English or Spanish: the choice of the user (localStorage
// "language"), or the language of the browser the first time. The texts are in
// locales/<language>/<namespace>.json, one namespace per area of the app, with
// the same keys in both languages (i18n.test.ts checks it).
export const languages = ["en", "es"] as const;
export type Language = (typeof languages)[number];

const files = import.meta.glob<{ default: Record<string, unknown> }>("./locales/*/*.json", {
  eager: true,
});

const resources: Record<string, Record<string, Record<string, unknown>>> = {};
for (const [path, module] of Object.entries(files)) {
  const [, language, namespace] = path.match(/\.\/locales\/(\w+)\/(\w+)\.json$/)!;
  resources[language] ??= {};
  resources[language][namespace] = module.default;
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: languages,
    fallbackLng: "en",
    load: "languageOnly",
    defaultNS: "common",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "language",
      caches: ["localStorage"],
    },
  });

// the dates of dayjs and the language of the page follow the one of the app
const apply = (language: string) => {
  dayjs.locale(language);
  document.documentElement.lang = language;
};
apply(i18n.resolvedLanguage ?? "en");
i18n.on("languageChanged", apply);

// the language of the app: what the API is asked to answer in (Accept-Language)
// and what dates and money are formatted with
export const currentLanguage = (): Language =>
  (i18n.resolvedLanguage as Language | undefined) ?? "en";

export default i18n;
