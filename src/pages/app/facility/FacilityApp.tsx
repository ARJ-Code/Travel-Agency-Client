import { Tag } from "antd";
import { facility } from "../../../api/services";
import { Facility, FacilityType } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import FacilityForm from "./FacilityForm";

const FacilityTag = (type: FacilityType) => {
  switch (type) {
    case FacilityType.Hotel:
      return <Tag color="green">Hotel</Tag>;
    case FacilityType.Excursion:
      return <Tag color="blue">Excursion</Tag>;
    case FacilityType.Flight:
      return <Tag color="purple">Flight</Tag>;
  }
};

const FacilityApp = () => (
  <CrudPage
    title="Facilities"
    entity="Facility"
    controller={facility()}
    query={(search) => ({
      select: ["id", "name", "type"],
      filter: { Name: { contains: search } },
    })}
    columns={[
      { title: "Name", key: "name", render: (v: Facility) => v.name },
      {
        title: "Type",
        key: "type",
        render: (v: Facility) => FacilityTag(v.type),
      },
    ]}
    Form={FacilityForm}
    toFormValues={(v) => ({ name: v.name, type: v.type })}
  />
);

export default FacilityApp;
