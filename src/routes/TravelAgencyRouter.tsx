import { BrowserRouter, Route, Routes } from "react-router";
import { lazy, Suspense, useContext, useEffect, useEffectEvent } from "react";
import { UserContext } from "../context/UserContext";
import { authService } from "../api/auth";
import { ApiResponse } from "../types/api";
import { User } from "../types/auth";
import { useState } from "react";
import MySpin from "../layout/MySpin";
import MyLayout from "../layout/MyLayout";
import SessionExpired from "./SessionExpired";
import PageLoading from "../layout/PageLoading";

const AuthRouter = lazy(() =>
  import("./AuthRouter").then((m) => ({ default: m.AuthRouter }))
);

const TravelAgencyRouter = () => {
  const { login, user } = useContext(UserContext);
  const { renew } = authService();

  const [loading, setLoading] = useState(true);

  const checkRegister = () => {
    const token = localStorage.getItem("token");

    if (token) {
      setLoading(true);
      renew()
        .then((response: ApiResponse<User>) => {
          if (response.ok) {
            login(response.value!);
          } else setLoading(false);
        })
        .catch(() => setLoading(false));
    } else setLoading(false);
  };

  useEffect(() => {
    if (user) setLoading(false);
  }, [user]);

  // once, when the app starts
  const checkOnStart = useEffectEvent(checkRegister);
  useEffect(() => {
    checkOnStart();
  }, []);

  return (
    <>
      {loading ? (
        <MySpin loading={loading} initial={true} />
      ) : (
        <BrowserRouter>
          <SessionExpired />
          <Routes>
            <Route
              path="/auth/*"
              element={
                <Suspense fallback={<PageLoading />}>
                  <AuthRouter />
                </Suspense>
              }
            ></Route>
            <Route path="*" element={<MyLayout />}></Route>
          </Routes>
        </BrowserRouter>
      )}
    </>
  );
};

export default TravelAgencyRouter;
