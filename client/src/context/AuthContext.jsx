import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, refreshSession, setAccessToken, setOnSessionLost } from "../lib/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | authed | anon

  const start = useCallback((data) => {
    setAccessToken(data.accessToken);
    setUser(data.user);
    setStatus("authed");
  }, []);

  const clear = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus("anon");
  }, []);

  // On every page load, the httpOnly cookie is exchanged for a fresh access token.
  useEffect(() => {
    setOnSessionLost(clear);
    refreshSession().then(start).catch(clear);
  }, [start, clear]);

  const login = useCallback(
    async (email, password) => start(await api.post("/api/auth/login", { email, password })),
    [start]
  );
  const register = useCallback(
    async (fields) => start(await api.post("/api/auth/register", fields)),
    [start]
  );
  const logout = useCallback(async () => {
    try {
      await api.post("/api/auth/logout");
    } finally {
      clear();
    }
  }, [clear]);

  const value = useMemo(
    () => ({ user, status, login, register, logout, setUser }),
    [user, status, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}