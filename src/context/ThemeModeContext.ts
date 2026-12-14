import { createContext } from "react";

export type ThemeMode = "light" | "dark";

export const ThemeModeContext = createContext<{
  mode: ThemeMode;
  toggle: () => void;
}>({
  mode: "light",
  toggle: () => {},
});
