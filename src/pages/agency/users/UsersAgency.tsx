import { Tag } from "antd";
import { userAgency } from "../../../api/auth";
import { Roles, UserAgency } from "../../../types/auth";
import UserAgencyForm from "./UsersAgencyForm";
import CrudPage from "../../../common/CrudPage";

// the users of the agency are created and deleted, not edited
const UsersAgency = () => (
  <CrudPage
    title="Users"
    entity="User"
    controller={userAgency()}
    query={(search) => ({
      select: ["id", "name", "email", "role"],
      filter: { and: [{ Name: { contains: search } }] },
    })}
    columns={[
      { title: "Name", key: "name", render: (v: UserAgency) => v.name },
      { title: "Email", key: "email", render: (v: UserAgency) => v.email },
      {
        title: "Role",
        key: "role",
        render: (v: UserAgency) =>
          v.role === Roles.ManagerAgency ? (
            <Tag color="blue">Manager</Tag>
          ) : (
            <Tag color="green">Employee</Tag>
          ),
      },
    ]}
    Form={UserAgencyForm}
  />
);

export default UsersAgency;
