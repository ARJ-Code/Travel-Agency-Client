import { Button, Drawer, Typography } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import { FC, ReactNode } from "react";
import { useIsMobile } from "./responsive";
import { useTranslation } from "react-i18next";

// The pieces of the detail views: a sheet with the image on top, sections
// with an icon, facts (price, dates...) and compact chips for the related
// entities (a hotel's place, an excursion's activities...).

export interface MiniEntityProps {
  title: ReactNode;
  // what it is: "Hotel", "Place"...; shown small above the title
  kind?: string;
  subtitle?: ReactNode;
  image?: string;
  icon?: ReactNode;
  onClick?: () => void;
}

export const MiniEntity: FC<MiniEntityProps> = ({
  title,
  kind,
  subtitle,
  image,
  icon,
  onClick,
}) => (
  <div
    className={`mini-entity ${onClick ? "mini-entity-link" : ""}`}
    onClick={onClick}
    role={onClick ? "button" : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={(e) => {
      if (onClick && (e.key === "Enter" || e.key === " ")) onClick();
    }}
  >
    {image ? (
      <img className="mini-entity-image" src={image} alt="" />
    ) : (
      <span className="mini-entity-icon">{icon}</span>
    )}
    <span className="mini-entity-text">
      {kind && <span className="mini-entity-kind">{kind}</span>}
      <span className="mini-entity-title">{title}</span>
      {subtitle && <span className="mini-entity-subtitle">{subtitle}</span>}
    </span>
  </div>
);

// several MiniEntity side by side, wrapping
export const MiniEntityList: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="mini-entity-list">{children}</div>
);

export interface DetailModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  kind?: string;
  image?: string;
  // under the title: stars, a route...
  subtitle?: ReactNode;
  children?: ReactNode;
}

// A sheet that slides in from the left up to the middle of the screen (the
// whole width on phones), so the list stays in sight beside it.
export const DetailModal: FC<DetailModalProps> = ({
  open,
  onClose,
  title,
  kind,
  image,
  subtitle,
  children,
}) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="left"
      width={isMobile ? "100%" : "max(520px, 50vw)"}
      closable={false}
      title={null}
      rootClassName="detail-sheet"
      styles={{ body: { padding: 0 } }}
    >
      <Button
        className="detail-close"
        shape="circle"
        icon={<CloseOutlined />}
        aria-label={t("actions.close")}
        onClick={onClose}
      />
      {image && <img className="detail-hero" src={image} alt="" />}
      <div className={`detail-body ${image ? "" : "detail-body-plain"}`}>
        <div className="detail-heading">
          {kind && <span className="detail-kind">{kind}</span>}
          <Typography.Title level={2} className="detail-title">
            {title}
          </Typography.Title>
          {subtitle && <div className="detail-subtitle">{subtitle}</div>}
        </div>
        {children}
      </div>
    </Drawer>
  );
};

export const DetailSection: FC<{
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}> = ({ title, icon, children }) => (
  <section className="detail-section">
    <h3 className="detail-section-title">
      {icon}
      {title}
    </h3>
    <div className="detail-section-content">{children}</div>
  </section>
);

// short values in a row: price, availability, duration...
export const DetailFacts: FC<{
  facts: { label: string; value: ReactNode }[];
}> = ({ facts }) => (
  <dl className="detail-facts">
    {facts.map((f) => (
      <div key={f.label} className="detail-fact">
        <dt>{f.label}</dt>
        <dd>{f.value}</dd>
      </div>
    ))}
  </dl>
);
