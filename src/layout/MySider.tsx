import { useLocation, useNavigate } from "react-router";
import logo from "../assets/logo.jpg";

import React, { FC, useContext, useState } from "react";
import type { MenuProps } from "antd";
import { Menu } from "antd";
import { UserContext } from "../context/UserContext";
import { isAgencyRole, isAppRole, panelOf } from "../common/roles";
import { useTranslation } from "react-i18next";
import { agencySections } from "../common/agencySections";
import { appSections } from "../common/appSections";
import { PanelSection } from "../common/SectionLayout";
import { useAgencyApproval } from "../common/agency/approval";

type MenuItem = Required<MenuProps>["items"][number];

// The menu of the agency and admin panels (the public site has a top bar).
// leaves use their route as key, so the menu highlights the current page;
// submenus use a "sub:" key
function getItem(
  label: React.ReactNode,
  key: string,
  icon?: React.ReactNode,
  children?: MenuItem[]
): MenuItem {
  return { key, icon, children, label } as MenuItem;
}

interface MySiderProps {
  collapsed: boolean;
  // called after navigating, e.g. to close the drawer on mobile
  onNavigate?: () => void;
}

const MySider: FC<MySiderProps> = ({ collapsed, onNavigate }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useContext(UserContext);
  const { approved } = useAgencyApproval();

  // the sections of the panel of the role, as submenus that fold
  const sections: PanelSection[] = isAgencyRole(user?.role)
    ? agencySections(t, user?.role, approved)
    : isAppRole(user?.role)
      ? appSections(t, user?.role)
      : [];
  const items: MenuItem[] = sections.map((section) =>
    getItem(
      section.title,
      `sub:${section.key}`,
      section.icon,
      section.links.map((link) => getItem(link.label, link.to, link.icon))
    )
  );

  // the section of the current page opens (also when reached by a link
  // elsewhere); the others stay as the user left them
  const current = sections.find((x) => x.links.some((l) => pathname.startsWith(l.to)));
  const currentKey = current && `sub:${current.key}`;
  const [openKeys, setOpenKeys] = useState<string[]>(currentKey ? [currentKey] : []);
  const [openedFor, setOpenedFor] = useState(currentKey);
  if (currentKey !== openedFor) {
    setOpenedFor(currentKey);
    if (currentKey && !openKeys.includes(currentKey)) setOpenKeys([...openKeys, currentKey]);
  }

  const panel = panelOf(user?.role);

  return (
    <div className="sider">
      <div
        className={`sider-brand ${collapsed ? "sider-brand-collapsed" : ""}`}
        onClick={() => {
          navigate(panel?.home ?? "/");
          onNavigate?.();
        }}
      >
        <img className="sider-logo" src={logo} alt="Jara Travel" />
        {!collapsed && (
          <span className="sider-title">
            Jara Travel
            {panel && <small>{panel.name}</small>}
          </span>
        )}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        items={items}
        selectedKeys={[pathname]}
        {...(collapsed ? {} : { openKeys, onOpenChange: setOpenKeys })}
        onClick={({ key }) => {
          navigate(key);
          onNavigate?.();
        }}
      />
    </div>
  );
};

export default MySider;
