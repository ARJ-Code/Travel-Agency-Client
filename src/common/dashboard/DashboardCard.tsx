import { ReactNode } from "react";
import { Card } from "antd";

// A block of a dashboard: a title, its actions (order, export) and its content
const DashboardCard = ({
  title,
  extra,
  children,
  className = "",
}: {
  title: string;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <Card title={title} extra={extra} className={`dashboard-card ${className}`} size="small">
    {children}
  </Card>
);

export default DashboardCard;
