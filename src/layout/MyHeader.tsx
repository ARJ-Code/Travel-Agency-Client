import { MenuOutlined } from "@ant-design/icons";
import { FC, useContext } from "react";
import { Button, Typography } from "antd";
import { UserContext } from "../context/UserContext";
import { panelOf } from "../common/roles";
import UserMenu from "./UserMenu";

interface MyHeaderProps {
  isMobile: boolean;
  openMenu: () => void;
}

// the bar of the agency and admin panels
const MyHeader: FC<MyHeaderProps> = ({ isMobile, openMenu }) => {
  const { user } = useContext(UserContext);
  const panel = panelOf(user?.role);

  return (
    <div className="layout-header-content">
      <div className="panel-header-title">
        {isMobile && (
          <Button
            type="text"
            aria-label="Open menu"
            icon={<MenuOutlined />}
            onClick={openMenu}
          />
        )}
        <Typography.Text strong>{panel?.name}</Typography.Text>
      </div>
      <UserMenu compact={isMobile} />
    </div>
  );
};

export default MyHeader;
