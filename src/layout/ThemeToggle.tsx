import { useContext } from "react";
import { Button, Tooltip } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { ThemeModeContext } from "../context/ThemeModeContext";
import { useTranslation } from "react-i18next";

const ThemeToggle = () => {
  const { t } = useTranslation();
  const { mode, toggle } = useContext(ThemeModeContext);
  const label = mode === "dark" ? t("theme.light") : t("theme.dark");

  return (
    <Tooltip title={label}>
      <Button
        type="text"
        shape="circle"
        aria-label={label}
        icon={mode === "dark" ? <SunOutlined /> : <MoonOutlined />}
        onClick={toggle}
      />
    </Tooltip>
  );
};

export default ThemeToggle;
