import { FC, useState } from "react";
import { Button, Drawer, Dropdown } from "antd";
import { DownOutlined, MenuOutlined } from "@ant-design/icons";
import { NavLink, useNavigate } from "react-router";
import logo from "../assets/logo.jpg";
import { useIsMobile } from "../common/responsive";
import UserMenu from "./UserMenu";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import CartButton from "./CartButton";
import { useTranslation } from "react-i18next";

// what you can book, then the catalog of the services they are made of
// label: the key of its text
const offerLinks = [
  { to: "/search", label: "search:submit" },
  { to: "/offer/hotel", label: "nav.hotels" },
  { to: "/offer/excursion", label: "nav.excursions" },
  { to: "/offer/flight", label: "nav.flights" },
  { to: "/package", label: "nav.packages" },
];

const exploreLinks = [
  { to: "/service/hotel", label: "nav.allHotels" },
  { to: "/service/excursion", label: "nav.allExcursions" },
  { to: "/service/flight", label: "nav.allFlights" },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  `site-nav-link ${isActive ? "is-active" : ""}`;

// the bar of the public site: brand, what you can book and the account
const SiteHeader: FC = () => {
  const { t } = useTranslation();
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
          aria-label={t("nav.openMenu")}
          icon={<MenuOutlined />}
          onClick={() => setOpen(true)}
        />
        {brand}
        <div className="site-header-end">
          <LanguageToggle />
          <ThemeToggle />
          <CartButton />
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
            <span className="site-drawer-group">{t("nav.book")}</span>
            {offerLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={navClass}
                onClick={() => setOpen(false)}
              >
                {t(l.label)}
              </NavLink>
            ))}
            <span className="site-drawer-group">{t("nav.explore")}</span>
            {exploreLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={navClass}
                onClick={() => setOpen(false)}
              >
                {t(l.label)}
              </NavLink>
            ))}
          </nav>
        </Drawer>
      </header>
    );

  return (
    <header className="site-header">
      {brand}
      <nav className="site-nav" aria-label={t("nav.main")}>
        {offerLinks.map((l) => (
          <NavLink key={l.to} to={l.to} className={navClass}>
            {t(l.label)}
          </NavLink>
        ))}
        <Dropdown
          menu={{
            items: exploreLinks.map((l) => ({ key: l.to, label: t(l.label) })),
            onClick: ({ key }) => navigate(key),
          }}
        >
          <button className="site-nav-link">
            {t("nav.explore")} <DownOutlined />
          </button>
        </Dropdown>
      </nav>
      <div className="site-header-end">
        <LanguageToggle />
        <ThemeToggle />
        <CartButton />
        <UserMenu />
      </div>
    </header>
  );
};

export default SiteHeader;
