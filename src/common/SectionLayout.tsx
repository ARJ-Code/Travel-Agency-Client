import { FC, ReactNode } from "react";
import { NavLink, Outlet } from "react-router";

export interface SectionLink {
  to: string;
  label: string;
  icon: ReactNode;
  // only active on this exact route (the index of a section)
  end?: boolean;
}

// a section of a panel: a submenu of MySider and the nav over its pages
export interface PanelSection<K extends string = string> {
  key: K;
  title: string;
  icon: ReactNode;
  links: SectionLink[];
}

export interface SectionLayoutProps {
  // the name of the section, for the nav
  title: string;
  links: SectionLink[];
}

// A section of pages (the tourist's account, a group of a panel): a nav of
// its pages over the current one, each one its own route
const SectionLayout: FC<SectionLayoutProps> = ({ title, links }) => (
  <div className="section">
    {links.length > 1 && (
      <nav className="section-nav" aria-label={title}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `section-nav-link ${isActive ? "is-active" : ""}`}
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    )}
    <Outlet />
  </div>
);

export default SectionLayout;
