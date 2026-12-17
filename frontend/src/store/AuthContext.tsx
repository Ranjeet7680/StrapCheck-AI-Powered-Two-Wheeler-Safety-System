import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, clearStoredTokens, getStoredToken, setStoredTokens } from "../services/api";
import type { User } from "../types";

export interface ToastItem {
  id: string;
  title: string;
  type: "success" | "warning" | "error" | "info";
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  toasts: ToastItem[];
  notify: (title: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    email: string;
    password: string;
    full_name: string;
    role: "rider" | "fleet_manager";
    preferred_language: string;
    vehicle_type: string;
  }) => Promise<User>;
  loginWithGoogleDemo: (email: string, fullName: string) => Promise<User>;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((title: string, type: ToastItem["type"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await apiRequest<User>("/api/users/me");
      setUser(me);
    } catch {
      clearStoredTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{
      access_token: string;
      refresh_token: string;
      user: User;
    }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredTokens(res.access_token, res.refresh_token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload: {
    email: string;
    password: string;
    full_name: string;
    role: "rider" | "fleet_manager";
    preferred_language: string;
    vehicle_type: string;
  }) => {
    const res = await apiRequest<{
      access_token: string;
      refresh_token: string;
      user: User;
    }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredTokens(res.access_token, res.refresh_token);
    setUser(res.user);
    return res.user;
  };

  const loginWithGoogleDemo = async (email: string, full_name: string) => {
    const res = await apiRequest<{
      access_token: string;
      refresh_token: string;
      user: User;
    }>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ email, full_name }),
    });
    setStoredTokens(res.access_token, res.refresh_token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    clearStoredTokens();
    setUser(null);
    notify("Signed out safely.", "info");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        toasts,
        notify,
        dismissToast,
        login,
        register,
        loginWithGoogleDemo,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
