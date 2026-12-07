import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { useTheme } from './ThemeContext';

const DEMO_KEY = 'Spendlens_demo_mode';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isDemo, setIsDemo] = useState(() => localStorage.getItem(DEMO_KEY) === 'true');
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  const refreshUser = useCallback(async () => {
    try {
      const me = await authService.me();
      setUser(me);
      if (me?.theme && localStorage.getItem('Spendlens_theme') !== me.theme) {
        setTheme(me.theme);
      }
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setTheme]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (credentials) => {
      const loggedIn = await authService.login(credentials);
      localStorage.removeItem(DEMO_KEY);
      setIsDemo(false);
      setUser(loggedIn);
      if (loggedIn?.theme) setTheme(loggedIn.theme);
      return loggedIn;
    },
    [setTheme]
  );

  const signup = useCallback(async (payload) => {
    const created = await authService.signup(payload);
    localStorage.removeItem(DEMO_KEY);
    setIsDemo(false);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem(DEMO_KEY);
    setIsDemo(false);
    try {
      await authService.logout();
    } catch {
      // Ignore if already logged out
    }
    setUser(null);
  }, []);

  const enterDemoMode = useCallback(() => {
    localStorage.setItem(DEMO_KEY, 'true');
    setIsDemo(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    localStorage.removeItem(DEMO_KEY);
    setIsDemo(false);
  }, []);

  const updateUserLocal = useCallback((updated) => {
    setUser((prev) => ({ ...prev, ...updated }));
  }, []);

  const effectiveUser = isDemo
    ? { id: 'DEMO_USER', name: 'Demo User', email: 'demo@spendlens.app', currency: 'INR', budget: 35000 }
    : user;

  return (
    <AuthContext.Provider
      value={{
        user,
        effectiveUser,
        isAuthenticated: Boolean(user),
        isDemo,
        canAccessApp: Boolean(user) || isDemo,
        loading,
        login,
        signup,
        logout,
        refreshUser,
        enterDemoMode,
        exitDemoMode,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
