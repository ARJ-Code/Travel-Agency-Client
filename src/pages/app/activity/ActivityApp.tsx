import { touristActivity } from "../../../api/services";
import { TouristActivity } from "../../../types/services";
import CrudPage from "../../../common/CrudPage";
import ShowActivity from "../../show/services/ShowActivity";
import TouristActivityForm from "./ActivityForm";
import { useTranslation } from "react-i18next";

const ActivityApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("activity.title")}
      entity={t("activity.entity")}
      controller={touristActivity()}
      exportResource="TouristActivity"
      query={(search) => ({
        select: ["id", "description", "name"],
        expand: { image: { select: ["id", "url", "name"] } },
        filter: { Name: { contains: search } },
      })}
      columns={[
        { title: t("shared.name"), key: "name", render: (v: TouristActivity) => v.name },
        {
          title: t("shared.description"),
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
};

export default ActivityApp;
