import { FC, ReactNode, useEffect, useState } from "react";
import { ConfigProvider } from "antd";
import theme, { darkTheme } from "../theme";
import { ThemeMode, ThemeModeContext } from "./ThemeModeContext";

const STORAGE_KEY = "theme-mode";

// the choice of the user, or the one of the system the first time
const initialMode = (): ThemeMode => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // storage blocked: follow the system
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

// Light or dark: antd's theme and data-theme on <html>, which switches the
// custom properties of the styles.
export const ThemeModeProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [mode, setMode] = useState<ThemeMode>(initialMode);

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // the choice lasts until reloading
    }
  }, [mode]);

  const toggle = () => setMode((m) => (m === "dark" ? "light" : "dark"));

  return (
    <ThemeModeContext.Provider value={{ mode, toggle }}>
      <ConfigProvider theme={mode === "dark" ? darkTheme : theme}>
        {children}
      </ConfigProvider>
    </ThemeModeContext.Provider>
  );
};
