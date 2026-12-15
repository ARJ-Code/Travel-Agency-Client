import { FC, useState } from "react";
import { Button, Drawer, Dropdown } from "antd";
import { DownOutlined, MenuOutlined } from "@ant-design/icons";
import { NavLink, useNavigate } from "react-router";
import logo from "../assets/logo.jpg";
import { useIsMobile } from "../common/responsive";
import UserMenu from "./UserMenu";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";

// what you can book, then the catalog of the services they are made of
const offerLinks = [
  { to: "/offer/hotel", label: "Hotels" },
  { to: "/offer/excursion", label: "Excursions" },
  { to: "/offer/flight", label: "Flights" },
  { to: "/package", label: "Packages" },
];

const exploreLinks = [
  { to: "/service/hotel", label: "All hotels" },
  { to: "/service/excursion", label: "All excursions" },
  { to: "/service/flight", label: "All flights" },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  `site-nav-link ${isActive ? "is-active" : ""}`;

// the bar of the public site: brand, what you can book and the account
const SiteHeader: FC = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const brand = (
    <NavLink to="/" className="site-brand" onClick={() => setOpen(false)}>
      <img src={logo} alt="" />
      <span>Jara Travel</span>
    </NavLink>
  );

  if (isMobile)
    return (
      <header className="site-header">
        <Button
          type="text"
          aria-label="Open menu"
          icon={<MenuOutlined />}
          onClick={() => setOpen(true)}
        />
        {brand}
        <div className="site-header-end">
          <LanguageToggle />
          <ThemeToggle />
          <UserMenu compact />
        </div>
        <Drawer
          placement="left"
          open={open}
          onClose={() => setOpen(false)}
          width={280}
          title={brand}
          className="site-drawer"
        >
          <nav className="site-drawer-nav">
            <span className="site-drawer-group">Book</span>
            {offerLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={navClass}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}
            <span className="site-drawer-group">Explore</span>
            {exploreLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={navClass}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </Drawer>
      </header>
    );

  return (
    <header className="site-header">
      {brand}
      <nav className="site-nav" aria-label="Main">
        {offerLinks.map((l) => (
          <NavLink key={l.to} to={l.to} className={navClass}>
            {l.label}
          </NavLink>
        ))}
        <Dropdown
          menu={{
            items: exploreLinks.map((l) => ({ key: l.to, label: l.label })),
            onClick: ({ key }) => navigate(key),
          }}
        >
          <button className="site-nav-link">
            Explore <DownOutlined />
          </button>
        </Dropdown>
      </nav>
      <div className="site-header-end">
        <LanguageToggle />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
};

export default SiteHeader;
