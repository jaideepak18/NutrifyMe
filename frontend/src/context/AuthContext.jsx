import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authApi,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(() => Boolean(getStoredToken()));

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
  }, [logout]);

  const loadProfile = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setInitializing(false);
      return null;
    }

    try {
      const res = await authApi.getProfile();
      setUser(res.user);
      return res.user;
    } catch {
      logout();
      return null;
    } finally {
      setInitializing(false);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      loadProfile();
    } else {
      setInitializing(false);
    }
  }, [token, loadProfile]);

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    if (!res?.token) {
      throw new Error(res?.message || 'Authentication failed');
    }
    setStoredToken(res.token);
    setToken(res.token);
    if (res.user) {
      setUser(res.user);
    } else {
      const profile = await authApi.getProfile();
      setUser(profile.user);
    }
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    return authApi.register(payload);
  }, []);

  const updateCalorieGoal = useCallback(async (dailyCalorieGoal) => {
    const res = await authApi.updateCalorieGoal(dailyCalorieGoal);
    if (res?.user) {
      setUser(res.user);
    } else {
      setUser((prev) =>
        prev ? { ...prev, dailyCalorieGoal: res.dailyCalorieGoal } : prev
      );
    }
    return res;
  }, []);

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    initializing,
    login,
    register,
    logout,
    updateCalorieGoal,
    refreshProfile: loadProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
