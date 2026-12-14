import { theme as antdTheme } from "antd";
import type { ThemeConfig } from "antd";

// The palette of the logo: a gold sun over a navy mountain. Keep in sync with
// the custom properties of styles/base/_base.scss.
export const MIDNIGHT = "#0e1e45"; // primary, sider, titles
export const SUN = "#f2b33d"; // accent: prices, highlights
export const MIST = "#f2f4f8"; // background of the app
export const INK = "#1b2236"; // text
export const SLATE = "#5d667a"; // secondary text
export const LINE = "#e3e7ef"; // borders

export const PRIMARY = MIDNIGHT;
export const SIDER_BG = MIDNIGHT;

export const BODY_FONT = '"Public Sans", Helvetica, Arial, sans-serif';
export const DISPLAY_FONT = '"Bricolage Grotesque", "Public Sans", sans-serif';

const theme: ThemeConfig = {
  token: {
    colorPrimary: MIDNIGHT,
    colorLink: "#2448a8",
    colorText: INK,
    colorTextSecondary: SLATE,
    colorBorder: LINE,
    colorBorderSecondary: LINE,
    colorBgLayout: MIST,
    colorWarning: SUN,
    borderRadius: 10,
    fontFamily: BODY_FONT,
    fontSize: 15,
  },
  components: {
    Layout: {
      siderBg: MIDNIGHT,
      triggerBg: "#091532",
      headerBg: "#ffffff",
      headerHeight: 60,
      headerPadding: "0 24px",
      bodyBg: MIST,
    },
    Menu: {
      darkItemBg: MIDNIGHT,
      darkSubMenuItemBg: "#091532",
      darkItemSelectedBg: "rgba(242, 179, 61, 0.16)",
      darkItemSelectedColor: SUN,
      itemBorderRadius: 8,
    },
    Typography: {
      fontFamilyCode: BODY_FONT,
    },
    Table: {
      headerBg: "#f7f8fb",
      headerColor: SLATE,
      rowHoverBg: "#f7f8fb",
    },
    Modal: {
      titleFontSize: 20,
    },
  },
};

// the night version: the sun becomes the primary color, with navy text on it
export const darkTheme: ThemeConfig = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    ...theme.token,
    colorPrimary: SUN,
    colorLink: "#f2c062",
    colorText: "#e4e8f2",
    colorTextSecondary: "#9aa4bb",
    colorBorder: "#243056",
    colorBorderSecondary: "#243056",
    colorBgLayout: "#0a1024",
    colorBgContainer: "#121a33",
    colorBgElevated: "#18213f",
  },
  components: {
    ...theme.components,
    Button: {
      primaryColor: MIDNIGHT,
    },
    Layout: {
      ...theme.components?.Layout,
      siderBg: "#070c1c",
      triggerBg: "#050914",
      headerBg: "#121a33",
      bodyBg: "#0a1024",
    },
    Menu: {
      ...theme.components?.Menu,
      darkItemBg: "#070c1c",
      darkSubMenuItemBg: "#050914",
    },
    Table: {
      headerBg: "#18213f",
      headerColor: "#9aa4bb",
      rowHoverBg: "#18213f",
    },
  },
};

export default theme;
