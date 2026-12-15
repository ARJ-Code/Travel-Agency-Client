import { useContext, useEffect } from "react";
import { useNavigate } from "react-router";
import { message } from "antd";
import { SESSION_EXPIRED } from "../api/fetch";
import { UserContext } from "../context/UserContext";
import i18n from "../i18n";

// a call with token got a 401: log out and go to the login, if there was a
// session (the renew at startup with an old token only drops the token)
const SessionExpired = () => {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    const onExpired = () => {
      if (!user) return;
      logout();
      message.warning(i18n.t("session.expired"));
      navigate("/auth/login");
    };

    window.addEventListener(SESSION_EXPIRED, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired);
  }, [user, logout, navigate]);

  return null;
};

export default SessionExpired;
