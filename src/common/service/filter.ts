import { Filter } from "../../types/odata";
import { FilterItem } from "../FilterSearch";
import i18n from "../../i18n";

// the texts are read when used, so they follow the language
export const anyOfferPackage: FilterItem = {
  get options() {
    return [
      { key: "0", value: "0", label: i18n.t("filters.offer") },
      { key: "1", value: "1", label: i18n.t("filters.package") },
    ];
  },
  get name() {
    return i18n.t("filters.offerOrPackage");
  },
  key: "any",
  styles: { width: "150px" },
};

export const buildFilter = (filter: Record<string, string>): Filter => {
  const f: Filter[] = [];

  if (filter?.any === "0") f.push({ offers: { any: {} } });
  if (filter?.any === "1")
    f.push({
      offers: {
        any: { packages: { any: { isSingleOffer: { eq: false } } } },
      },
    });

  return { and: f };
};
