// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);

const TOKEN_KEY  = "auth_token";
const USER_KEY   = "auth_user";
const EXPIRY_KEY = "auth_expiry";
const API_URL = import.meta.env.VITE_API_URL;

const storage = {
  get:    (k)      => localStorage.getItem(k),
  set:    (k, v)   => localStorage.setItem(k, v),
  remove: (...ks)  => ks.forEach(k => localStorage.removeItem(k)),
};

function isTokenValid() {
  const token  = storage.get(TOKEN_KEY);
  const expiry = storage.get(EXPIRY_KEY);
  if (!token || !expiry) return false;
  return Date.now() < Number(expiry);
}

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(storage.get(USER_KEY)); } catch { return null; }
  });
  const [token,   setToken]   = useState(() => isTokenValid() ? storage.get(TOKEN_KEY) : null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!isTokenValid()) {
      storage.remove(TOKEN_KEY, USER_KEY, EXPIRY_KEY);
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const expiry = storage.get(EXPIRY_KEY);
    if (!expiry) return;
    const ms = Number(expiry) - Date.now();
    if (ms <= 0) return;
    const timer = setTimeout(() => {
      logout();
    }, ms);
    return () => clearTimeout(timer);
  }, [token]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL + "login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login gagal. Periksa email dan kata sandi.");
      }

      const expiresIn = (data.expires_in ?? 3600) * 1000;
      const expiry    = Date.now() + expiresIn;

      storage.set(TOKEN_KEY,  data.data.token);
      storage.set(USER_KEY,   JSON.stringify(data.data.user));
      storage.set(EXPIRY_KEY, String(expiry));

      setToken(data.data.token);
      setUser(data.data.user);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const tok = storage.get(TOKEN_KEY);
      if (tok) {
        await fetch(API_URL + "logout", {
          method:  "POST",
          headers: { Authorization: `Bearer ${tok}` },
        }).catch(() => {});
      }
    } finally {
      storage.remove(TOKEN_KEY, USER_KEY, EXPIRY_KEY);
      setToken(null);
      setUser(null);
      setError(null);
    }
  }, []);

  const value = {
    user,
    token,
    loading,
    error,
    isAuthenticated: !!token && isTokenValid(),
    login,
    logout,
    clearError: () => setError(null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ── hook ─────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus digunakan di dalam <AuthProvider>");
  return ctx;
}