import { FC, ReactNode, useEffect, useState } from "react";
import { ConfigProvider } from "antd";
import enUS from "antd/locale/en_US";
import esES from "antd/locale/es_ES";
import { useTranslation } from "react-i18next";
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
// custom properties of the styles. Also the language of antd's components
// (date pickers, tables, pagination), the one of the app.
export const ThemeModeProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [mode, setMode] = useState<ThemeMode>(initialMode);
  const { i18n } = useTranslation();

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
      <ConfigProvider
        theme={mode === "dark" ? darkTheme : theme}
        locale={i18n.resolvedLanguage === "es" ? esES : enUS}
      >
        {children}
      </ConfigProvider>
    </ThemeModeContext.Provider>
  );
};
