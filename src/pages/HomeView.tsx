import React, { useContext, useEffect, useState } from "react";
import { Button } from "antd";
import {
  CompassOutlined,
  GiftOutlined,
  HomeOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router";
import { Image } from "../types/api";
import { getRandomImage } from "../api/image";
import { UserContext } from "../context/UserContext";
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

const categories = [
  {
    icon: <HomeOutlined />,
    title: "Hotels",
    text: "Stays with the facilities each agency includes",
    to: "/offer/hotel",
  },
  {
    icon: <CompassOutlined />,
    title: "Excursions",
    text: "Places and activities, some with a night away",
    to: "/offer/excursion",
  },
  {
    icon: <SendOutlined />,
    title: "Flights",
    text: "Seats on the routes agencies sell",
    to: "/offer/flight",
  },
  {
    icon: <GiftOutlined />,
    title: "Packages",
    text: "Hotel, excursion and flight together, with a discount",
    to: "/package",
  },
];

const HomeView: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [images, setImages] = useState<Image[]>(initial);
  const [current, setCurrent] = useState(0);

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
          <h1 className="landing-title">Travel with us</h1>
          <p className="landing-lead">
            Hotels, excursions and flights from travel agencies, in one place.
            Pick an offer, reserve it, and the agency takes care of the rest.
          </p>
          <div className="landing-ctas">
            <Button
              size="large"
              className="landing-cta-primary"
              onClick={() => navigate("/offer/hotel")}
            >
              See offers
            </Button>
            <Button
              size="large"
              ghost
              onClick={() => navigate("/package")}
            >
              See packages
            </Button>
          </div>
        </div>
      </section>

      <nav className="landing-categories" aria-label="What you can book">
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

      {!user && (
        <section className="landing-agencies">
          <div>
            <h2>Do you run a travel agency?</h2>
            <p>
              Publish your hotel, excursion and flight offers, put them
              together in packages and sell tickets from the same place.
            </p>
          </div>
          <Button
            size="large"
            onClick={() => navigate("/auth/register/agency")}
          >
            Register your agency
          </Button>
        </section>
      )}

      <footer className="landing-footer">
        <img src={logo} alt="" />
        <span>Jara Travel</span>
        <a href="https://github.com/Jara-Devs">Made by Jara Devs</a>
      </footer>
    </div>
  );
};

export default HomeView;
