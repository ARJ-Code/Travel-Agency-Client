import { Button, Tooltip } from "antd";
import { useTranslation } from "react-i18next";

// switches between English and Spanish; the choice is remembered
const LanguageToggle = () => {
  const { t, i18n } = useTranslation();
  const next = i18n.resolvedLanguage === "es" ? "en" : "es";

  return (
    <Tooltip title={t("language.switch")}>
      <Button
        type="text"
        shape="circle"
        aria-label={t("language.switch")}
        onClick={() => i18n.changeLanguage(next)}
      >
        {next.toUpperCase()}
      </Button>
    </Tooltip>
  );
};

export default LanguageToggle;
