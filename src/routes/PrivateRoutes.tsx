import { FunctionComponent, ReactNode, useContext } from "react";
import { Navigate } from "react-router";
import { Roles } from "../types/auth";
import { UserContext } from "../context/UserContext";

type Props = {
  requiredRoles: Roles[];
  // the page, or children for a group of routes (a SectionLayout)
  component?: React.ComponentType;
  children?: ReactNode;
};

const PrivateRoutes: FunctionComponent<Props> = ({
  requiredRoles,
  component: Component,
  children,
}) => {
  const { user } = useContext(UserContext);

  const canAccess =
    user != null &&
    (requiredRoles.indexOf(Roles.User) !== -1 ||
      requiredRoles.indexOf(user.role) !== -1);

  return canAccess ? (
    Component ? <Component /> : <>{children}</>
  ) : (
    <Navigate to="/auth/login" replace></Navigate>
  );
};

export default PrivateRoutes;
