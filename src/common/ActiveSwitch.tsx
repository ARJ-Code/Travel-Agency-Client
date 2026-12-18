import { FC, useState } from "react";
import { message, Switch } from "antd";
import { useTranslation } from "react-i18next";
import { ApiResponse } from "../types/api";

export interface ActiveSwitchProps {
  active: boolean;
  // what is switched, for the screen readers and the messages: "City Havana"
  label: string;
  disabled?: boolean;
  // PATCH .../activation of the element
  onChange: (isActive: boolean) => Promise<ApiResponse<unknown>>;
  // after the API accepted it, e.g. to reload the list
  onChanged: () => void;
}

// The "Active" switch of a row of the panels: it shows the state that the API
// keeps, so it only moves when the API accepts the change.
const ActiveSwitch: FC<ActiveSwitchProps> = ({
  active,
  label,
  disabled,
  onChange,
  onChanged,
}) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const change = async (isActive: boolean) => {
    setLoading(true);
    const response = await onChange(isActive);
    setLoading(false);

    if (response.ok) {
      message.success(t(isActive ? "activation.activated" : "activation.deactivated", { label }));
      onChanged();
    } else message.error(response.message);
  };

  return (
    <Switch
      checked={active}
      loading={loading}
      disabled={disabled}
      aria-label={t("activation.switch", { label })}
      onChange={change}
    />
  );
};

export default ActiveSwitch;
