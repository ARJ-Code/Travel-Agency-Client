import { touristActivity } from "../../../api/services";
import { TouristActivity } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import ShowActivity from "../../show/services/ShowActivity";
import TouristActivityForm from "./ActivityForm";

const ActivityApp = () => (
  <CrudPage
    title="Tourist Activities"
    entity="Tourist activity"
    controller={touristActivity()}
    query={(search) => ({
      select: ["id", "description", "name"],
      expand: { image: { select: ["id", "url", "name"] } },
      filter: { Name: { contains: search } },
    })}
    columns={[
      { title: "Name", key: "name", render: (v: TouristActivity) => v.name },
      {
        title: "Description",
        key: "description",
        render: (v: TouristActivity) => v.description,
      },
    ]}
    Form={TouristActivityForm}
    toFormValues={(v) => ({
      name: v.name,
      description: v.description,
      image: v.image,
    })}
    renderShow={(v, open, onClose) => (
      <ShowActivity open={open} onOk={onClose} touristActivity={v} />
    )}
  />
);

export default ActivityApp;
