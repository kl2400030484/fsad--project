import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as authService from "../api/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = authService.getStoredSession();
    if (session?.token && session?.user) {
      setToken(session.token);
      setUser(session.user);
    }
    setLoading(false);
  }, []);

  const login = async (payload) => {
    const session = await authService.login(payload);
    authService.persistSession(session);
    setToken(session.token);
    setUser(session.user);
    return session;
  };

  const signup = async (payload) => {
    const session = await authService.signup(payload);
    authService.persistSession(session);
    setToken(session.token);
    setUser(session.user);
    return session;
  };

  const logout = () => {
    authService.clearSession();
    setToken(null);
    setUser(null);
  };

  const updateSessionUser = (nextUser) => {
    setUser(nextUser);
    authService.updateStoredUser(nextUser);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      signup,
      logout,
      updateSessionUser,
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
