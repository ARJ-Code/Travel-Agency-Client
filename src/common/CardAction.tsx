import { FC, ReactNode } from "react";

// an action of a catalog card: an icon with a label; without onClick it is a
// fact (places left, discount)
const CardAction: FC<{
  icon: ReactNode;
  label: ReactNode;
  onClick?: () => void;
  active?: boolean;
  primary?: boolean;
}> = ({ icon, label, onClick, active = false, primary = false }) => {
  const className = `card-action ${active ? "is-active" : ""} ${
    primary ? "is-primary" : ""
  }`;

  if (!onClick)
    return (
      <span className={`${className} is-fact`}>
        {icon}
        {label}
      </span>
    );

  return (
    <button type="button" className={className} onClick={onClick}>
      {icon}
      {label}
    </button>
  );
};

export default CardAction;
