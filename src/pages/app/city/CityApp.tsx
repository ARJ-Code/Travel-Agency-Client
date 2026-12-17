import { city } from "../../../api/services";
import { City } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import ShowCity from "../../show/services/ShowCity";
import CityForm from "./CityForm";
import { useTranslation } from "react-i18next";
import { countryName } from "../../../common/countries";

const CityApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("city.title")}
      entity={t("city.entity")}
      controller={city()}
      exportResource="City"
      query={(search) => ({
        select: ["id", "name", "countryCode"],
        expand: { image: { select: ["id", "url", "name"] } },
        filter: { name: { contains: search } },
      })}
      columns={[
        { title: t("shared.name"), key: "name", render: (v: City) => v.name },
        { title: t("city.country"), key: "countryCode", render: (v: City) => countryName(v.countryCode) },
      ]}
      Form={CityForm}
      toFormValues={(v) => ({ name: v.name, countryCode: v.countryCode, image: v.image })}
      renderShow={(v, open, onClose) => (
        <ShowCity open={open} onOk={onClose} city={v} />
      )}
    />
  );
};

export default CityApp;
