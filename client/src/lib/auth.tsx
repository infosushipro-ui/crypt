import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

interface UserBalanceData {
  id: number;
  userId: number;
  coinName: string;
  balance: string;
}

interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: string;
  balance: string;
  accountStatus?: string;
  balances?: UserBalanceData[];
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  isLoading: boolean;
  updateUser: (user: AuthUser) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function getStorageKey(): string {
  if (window.location.pathname.startsWith("/admin")) {
    return "admin_token";
  }
  return "token";
}

function getSavedToken(): { token: string; key: string } | null {
  const adminToken = localStorage.getItem("admin_token");
  const userToken = localStorage.getItem("token");
  const isAdminPath = window.location.pathname.startsWith("/admin");

  if (isAdminPath && adminToken) return { token: adminToken, key: "admin_token" };
  if (!isAdminPath && userToken) return { token: userToken, key: "token" };
  if (adminToken) return { token: adminToken, key: "admin_token" };
  if (userToken) return { token: userToken, key: "token" };
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [storageKey, setStorageKey] = useState<string>("token");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = getSavedToken();
    if (saved) {
      setToken(saved.token);
      setStorageKey(saved.key);
      fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${saved.token}` },
      })
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error("Invalid token");
        })
        .then((userData) => {
          setUser(userData);
          const correctKey = userData.role === "admin" ? "admin_token" : "token";
          if (saved.key !== correctKey) {
            localStorage.removeItem(saved.key);
            localStorage.setItem(correctKey, saved.token);
            setStorageKey(correctKey);
          }
        })
        .catch(() => {
          localStorage.removeItem(saved.key);
          setToken(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback((newToken: string, newUser: AuthUser) => {
    const key = newUser.role === "admin" ? "admin_token" : "token";
    localStorage.setItem(key, newToken);
    setStorageKey(key);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(storageKey);
    setToken(null);
    setUser(null);
  }, [storageKey]);

  const updateUser = useCallback((updatedUser: AuthUser) => {
    setUser(updatedUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = token || localStorage.getItem(storageKey);
    if (!currentToken) return;
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
      } else if (res.status === 401) {
        localStorage.removeItem(storageKey);
        setToken(null);
        setUser(null);
      }
    } catch {}
  }, [token, storageKey]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
