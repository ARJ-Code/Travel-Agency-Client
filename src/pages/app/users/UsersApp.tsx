import { Tag } from "antd";
import { userSystem } from "../../../api/auth";
import { UserSystem } from "../../../types/auth";
import CrudPage from "../../../common/CrudPage";
import UserForm from "./UsersForm";

const UsersApp = () => (
  <CrudPage
    title="Users"
    entity="User"
    controller={userSystem()}
    query={(search) => ({
      select: ["id", "name", "email", "role"],
      filter: { and: [{ Name: { contains: search } }] },
    })}
    columns={[
      { title: "Name", key: "name", render: (v: UserSystem) => v.name },
      { title: "Email", key: "email", render: (v: UserSystem) => v.email },
      {
        title: "Role",
        key: "role",
        render: () => <Tag color="green">Employee</Tag>,
      },
    ]}
    Form={UserForm}
  />
);

export default UsersApp;
