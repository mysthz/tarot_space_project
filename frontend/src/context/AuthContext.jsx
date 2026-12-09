import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api, setToken, clearToken, getToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const refreshUser = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setReady(true);
      return;
    }
    try {
      setUser(await api("/users/me", { auth: true }));
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (loginValue, password) => {
      const data = await api("/auth/login", {
        method: "POST",
        body: { login: loginValue, password },
      });
      setToken(data.access_token);
      await refreshUser();
    },
    [refreshUser]
  );

  const register = useCallback(
    async (name, loginValue, password) => {
      await api("/auth/register", {
        method: "POST",
        body: { name, login: loginValue, password },
      });
      await login(loginValue, password);
    },
    [login]
  );

  const updateProfile = useCallback(async (name, loginValue) => {
    const updated = await api("/users/me", {
      method: "PUT",
      auth: true,
      body: { name, login: loginValue },
    });
    setUser(updated);
    return updated;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, ready, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
