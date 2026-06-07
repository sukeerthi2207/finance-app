import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { migrateLegacyStorage, STORAGE_KEYS } from "../config/app.js";

const AuthContext = createContext(null);

const readStoredUser = () => {
  migrateLegacyStorage();
  try {
    const value = localStorage.getItem(STORAGE_KEYS.user);
    return value ? JSON.parse(value) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEYS.user);
    localStorage.removeItem(STORAGE_KEYS.token);
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(() => {
    migrateLegacyStorage();
    return Boolean(localStorage.getItem(STORAGE_KEYS.token));
  });

  useEffect(() => {
    migrateLegacyStorage();
    const token = localStorage.getItem(STORAGE_KEYS.token);
    const storedUser = readStoredUser();
    if (!token) {
      setLoading(false);
      return;
    }

    if (token.startsWith("demo-") || token.includes("student-demo")) {
      if (storedUser) setUser(storedUser);
      setLoading(false);
      return;
    }

    const timeout = window.setTimeout(() => setLoading(false), 2500);

    authService.me()
      .then(({ data }) => {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(data));
        setUser(data);
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEYS.token);
        localStorage.removeItem(STORAGE_KEYS.user);
        setUser(null);
      })
      .finally(() => {
        window.clearTimeout(timeout);
        setLoading(false);
      });

    return () => window.clearTimeout(timeout);
  }, []);

  const login = (nextUser, token) => {
    if (token) localStorage.setItem(STORAGE_KEYS.token, token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser));
    setUser(nextUser);
    setLoading(false);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, logout, isAdmin: user?.role === "admin" }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
