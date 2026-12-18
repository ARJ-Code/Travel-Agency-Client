import { Tag } from "antd";
import { facility } from "../../../api/services";
import { Facility, FacilityType } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import FacilityForm from "./FacilityForm";
import i18n from "../../../i18n";
import { useTranslation } from "react-i18next";

const FacilityTag = (type: FacilityType) => {
  switch (type) {
    case FacilityType.Hotel:
      return <Tag color="green">{i18n.t("app:facilityType.hotel")}</Tag>;
    case FacilityType.Excursion:
      return <Tag color="blue">{i18n.t("app:facilityType.excursion")}</Tag>;
    case FacilityType.Flight:
      return <Tag color="purple">{i18n.t("app:facilityType.flight")}</Tag>;
  }
};

const FacilityApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("facility.title")}
      entity={t("facility.entity")}
      controller={facility()}
      exportResource="Facility"
      query={(search) => ({
        select: ["id", "name", "type"],
        filter: { Name: { contains: search } },
      })}
      columns={[
        { title: t("shared.name"), key: "name", render: (v: Facility) => v.name },
        {
          title: t("facility.type"),
          key: "type",
          render: (v: Facility) => FacilityTag(v.type),
        },
      ]}
      Form={FacilityForm}
      toFormValues={(v) => ({ name: v.name, type: v.type })}
    />
  );
};

export default FacilityApp;
