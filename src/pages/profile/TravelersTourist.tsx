import { useTranslation } from "react-i18next";
import { traveler } from "../../api/tourist";
import { Traveler } from "../../types/tourist";
import CrudPage from "../../common/CrudPage";
import TravelerForm from "./TravelerForm";
import { countryName } from "../../common/countries";

// the travelers the tourist saved, to pick them when reserving
const TravelersTourist = () => {
  const { t } = useTranslation("profile");

  return (
    <CrudPage
      title={t("travelers.title")}
      entity={t("travelers.entity")}
      controller={traveler()}
      exportResource="Traveler"
      query={(search) => ({
        select: ["id", "name", "identityDocument", "nationalityCode"],
        orderBy: [["name", "asc"]],
        filter: search ? { name: { contains: search } } : undefined,
      })}
      columns={[
        { title: t("travelers.name"), key: "name", render: (v: Traveler) => v.name },
        {
          title: t("travelers.identityDocument"),
          key: "identityDocument",
          render: (v: Traveler) => v.identityDocument,
        },
        {
          title: t("travelers.nationality"),
          key: "nationalityCode",
          render: (v: Traveler) => countryName(v.nationalityCode),
        },
      ]}
      Form={TravelerForm}
      toFormValues={(v) => ({
        name: v.name,
        identityDocument: v.identityDocument,
        nationalityCode: v.nationalityCode,
      })}
    />
  );
};

export default TravelersTourist;
