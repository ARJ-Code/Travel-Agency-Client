import { useContext } from "react";
import { ThemeModeContext } from "../../context/ThemeModeContext";

// SVG attributes do not read the custom properties of the styles: the colors
// of the charts for the current mode, from the palette of the logo
export const useChartColors = () => {
  const { mode } = useContext(ThemeModeContext);
  const dark = mode === "dark";
  return {
    primary: dark ? "#8fa6e0" : "#1a2c5c",
    accent: "#f2b33d",
    third: dark ? "#5fc7a8" : "#2e8b6f",
    grid: dark ? "#243056" : "#e3e7ef",
    text: dark ? "#9aa4bb" : "#5d667a",
    surface: dark ? "#121a33" : "#ffffff",
  };
};
