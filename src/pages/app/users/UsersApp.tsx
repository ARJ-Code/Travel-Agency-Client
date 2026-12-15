import { Tag } from "antd";
import { userSystem } from "../../../api/auth";
import { UserSystem } from "../../../types/auth";
import CrudPage from "../../../common/CrudPage";
import UserForm from "./UsersForm";
import { useTranslation } from "react-i18next";

const UsersApp = () => {
  const { t } = useTranslation("app");

  return (
    <CrudPage
      title={t("users.title")}
      entity={t("users.entity")}
      controller={userSystem()}
      query={(search) => ({
        select: ["id", "name", "email", "role"],
        filter: { and: [{ Name: { contains: search } }] },
      })}
      columns={[
        { title: t("shared.name"), key: "name", render: (v: UserSystem) => v.name },
        { title: t("users.email"), key: "email", render: (v: UserSystem) => v.email },
        {
          title: t("users.role"),
          key: "role",
          render: () => <Tag color="green">{t("users.employee")}</Tag>,
        },
      ]}
      Form={UserForm}
    />
  );
};

export default UsersApp;
