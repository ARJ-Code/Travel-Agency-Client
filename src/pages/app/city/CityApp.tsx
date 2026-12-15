import { city } from "../../../api/services";
import { City } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import ShowCity from "../../show/services/ShowCity";
import CityForm from "./CityForm";
import { useTranslation } from "react-i18next";

const CityApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("city.title")}
      entity={t("city.entity")}
      controller={city()}
      query={(search) => ({
        select: ["id", "name", "country"],
        expand: { image: { select: ["id", "url", "name"] } },
        filter: { name: { contains: search } },
      })}
      columns={[
        { title: t("shared.name"), key: "name", render: (v: City) => v.name },
        { title: t("city.country"), key: "country", render: (v: City) => v.country },
      ]}
      Form={CityForm}
      toFormValues={(v) => ({ name: v.name, country: v.country, image: v.image })}
      renderShow={(v, open, onClose) => (
        <ShowCity open={open} onOk={onClose} city={v} />
      )}
    />
  );
};

export default CityApp;
