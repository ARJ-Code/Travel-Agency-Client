import type { ThemeConfig } from "antd";

// the navy of the logo; gold is the background of the home and auth screens
export const PRIMARY = "#04154d";
export const SIDER_BG = "#001529";

const theme: ThemeConfig = {
  token: {
    colorPrimary: PRIMARY,
    colorLink: "#1d3fa8",
    borderRadius: 8,
    fontFamily: "Helvetica, Arial, sans-serif",
  },
  components: {
    Layout: {
      siderBg: SIDER_BG,
      triggerBg: "#002140",
      headerBg: "#ffffff",
      headerHeight: 56,
      headerPadding: "0 16px",
      bodyBg: "#f5f6fa",
    },
    Menu: {
      darkItemBg: SIDER_BG,
      darkSubMenuItemBg: "#000c17",
    },
  },
};

export default theme;
