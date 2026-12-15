import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import { userAgency } from "../../../api/auth";
import { Roles, UserAgency } from "../../../types/auth";
import UserAgencyForm from "./UsersAgencyForm";
import CrudPage from "../../../common/CrudPage";
import { useAgencyApproval } from "../../../common/agency/approval";

// the users of the agency are created and deleted, not edited
const UsersAgency = () => {
  const { t } = useTranslation("agency");
  const { blockedReason } = useAgencyApproval();

  return (
    <CrudPage
      lockedReason={blockedReason}
      title={t("users.title")}
      entity={t("users.entity")}
      controller={userAgency()}
      query={(search) => ({
        select: ["id", "name", "email", "role"],
        filter: { and: [{ Name: { contains: search } }] },
      })}
      columns={[
        { title: t("users.name"), key: "name", render: (v: UserAgency) => v.name },
        { title: t("users.email"), key: "email", render: (v: UserAgency) => v.email },
        {
          title: t("users.role"),
          key: "role",
          render: (v: UserAgency) =>
            v.role === Roles.ManagerAgency ? (
              <Tag color="blue">{t("users.manager")}</Tag>
            ) : (
              <Tag color="green">{t("users.employee")}</Tag>
            ),
        },
      ]}
      Form={UserAgencyForm}
    />
  );
};

export default UsersAgency;
