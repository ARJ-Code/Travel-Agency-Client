import React, { useContext, useEffect, useState } from "react";
import { Button } from "antd";
import {
  CompassOutlined,
  GiftOutlined,
  HomeOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Image } from "../types/api";
import { getRandomImage } from "../api/image";
import { UserContext } from "../context/UserContext";
import SearchForm from "./search/SearchForm";
import logo from "../assets/logo.jpg";

const initial: Image[] = [
  {
    id: "",
    name: "Paris",
    url: "https://viajes.nationalgeographic.com.es/medio/2022/07/13/paris_37bc088a_1280x720.jpg",
  },
  {
    id: "",
    name: "img2",
    url: "https://fotografias.larazon.es/clipping/cmsimages01/2019/10/24/033815A9-A128-455C-8F18-74809954CAF3/69.jpg?crop=2000,1125,x0,y105&width=1280&height=720&optimize=low&format=webply",
  },
  {
    id: "",
    name: "Venice",
    url: "https://www.10wallpaper.com/wallpaper/1366x768/1204/venice_italy_travel-Urban_Landscape_Wallpaper_1366x768.jpg",
  },
  {
    id: "",
    name: "Saona island",
    url: "https://app.goland.la/cdn/blog/DQAHDXRSRF1A/Y0NTOOIWKIQM/uploads/palm-trees-on-the-caribbean-tropical-beach-with-boats-saona-island-dominican-republic-vacation-travel-background-1280x720.jpeg",
  },
];

const SLIDE_MS = 6000;

const HomeView: React.FC = () => {
  const { t } = useTranslation("catalog");
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [images, setImages] = useState<Image[]>(initial);
  const [current, setCurrent] = useState(0);

  // built in the render so that the texts follow the language
  const categories = [
    {
      icon: <HomeOutlined />,
      title: t("landing.categories.hotels.title"),
      text: t("landing.categories.hotels.text"),
      to: "/offer/hotel",
    },
    {
      icon: <CompassOutlined />,
      title: t("landing.categories.excursions.title"),
      text: t("landing.categories.excursions.text"),
      to: "/offer/excursion",
    },
    {
      icon: <SendOutlined />,
      title: t("landing.categories.flights.title"),
      text: t("landing.categories.flights.text"),
      to: "/offer/flight",
    },
    {
      icon: <GiftOutlined />,
      title: t("landing.categories.packages.title"),
      text: t("landing.categories.packages.text"),
      to: "/package",
    },
  ];

  useEffect(() => {
    getRandomImage().then((response) => {
      if (response.ok)
        setImages((x) =>
          x.concat(response.value ?? []).sort(() => Math.random() - 0.5)
        );
    });
  }, []);

  // the photos cross-fade, unless the user asked for less motion
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setCurrent((c) => (c + 1) % images.length),
      SLIDE_MS
    );
    return () => window.clearInterval(timer);
  }, [images.length]);

  return (
    <div className="landing">
      <section className="landing-hero">
        {images.map((i, idx) => (
          <img
            key={`${i.url}-${idx}`}
            className={`landing-photo ${idx === current ? "is-current" : ""}`}
            src={i.url}
            alt=""
            aria-hidden={idx !== current}
          />
        ))}
        <div className="landing-hero-content">
          <h1 className="landing-title">{t("landing.title")}</h1>
          <p className="landing-lead">{t("landing.lead")}</p>
          <div className="landing-ctas">
            <Button
              size="large"
              className="landing-cta-primary"
              onClick={() => navigate("/offer/hotel")}
            >
              {t("landing.seeOffers")}
            </Button>
            <Button
              size="large"
              className="landing-cta-secondary"
              onClick={() => navigate("/package")}
            >
              {t("landing.seePackages")}
            </Button>
          </div>
        </div>
      </section>

      <nav className="landing-categories" aria-label={t("landing.categoriesLabel")}>
        {categories.map((c) => (
          <button
            key={c.to}
            className="landing-category"
            onClick={() => navigate(c.to)}
          >
            <span className="landing-category-icon">{c.icon}</span>
            <span className="landing-category-title">{c.title}</span>
            <span className="landing-category-text">{c.text}</span>
          </button>
        ))}
      </nav>

      <SearchForm />

      {!user && (
        <section className="landing-agencies">
          <div>
            <h2>{t("landing.agencies.title")}</h2>
            <p>{t("landing.agencies.text")}</p>
          </div>
          <Button
            size="large"
            onClick={() => navigate("/auth/register/agency")}
          >
            {t("landing.agencies.register")}
          </Button>
        </section>
      )}

      <footer className="landing-footer">
        <img src={logo} alt="" />
        <span>Jara Travel</span>
        <a href="https://github.com/Jara-Devs">{t("landing.madeBy")}</a>
      </footer>
    </div>
  );
};

export default HomeView;
