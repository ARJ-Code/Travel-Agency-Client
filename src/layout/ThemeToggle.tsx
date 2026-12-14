import { useContext } from "react";
import { Button, Tooltip } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { ThemeModeContext } from "../context/ThemeModeContext";

const ThemeToggle = () => {
  const { mode, toggle } = useContext(ThemeModeContext);
  const label = mode === "dark" ? "Light mode" : "Dark mode";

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
