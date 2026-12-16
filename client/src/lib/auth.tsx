import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import * as api from './api';
import type { User } from './types';

/**
 * Session state. The real app keeps a short-lived JWT access token in memory
 * and a refresh token in an httpOnly cookie ("stay logged in", section 4.1).
 * This mock keeps only the user id, in localStorage when "Keep me logged in" is on.
 */

interface AuthValue {
  user: User | null;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);
const KEY = 'codecollab.session';

function readSession(): User | null {
  try {
    const uid = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
    return (uid && api.userById(uid)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession);

  const store = (uid: string, remember: boolean) => {
    try {
      (remember ? localStorage : sessionStorage).setItem(KEY, uid);
    } catch {
      /* storage can be blocked; the session then lasts for this tab only */
    }
  };

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const u = await api.login(email, password);
    store(u.id, remember);
    setUser({ ...u });
  }, []);

  const register = useCallback(async (username: string, email: string, _password: string) => {
    const u = await api.register(username, email);
    store(u.id, true);
    setUser({ ...u });
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
    } catch {
      /* nothing to clear */
    }
    setUser(null);
  }, []);

  const refresh = useCallback(() => setUser((u) => (u ? { ...api.userById(u.id)! } : u)), []);

  const value = useMemo(() => ({ user, login, register, logout, refresh }), [user, login, register, logout, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** The signed-in user. Only use inside <RequireAuth>. */
export function useUser(): User {
  const { user } = useAuth();
  if (!user) throw new Error('useUser needs a signed-in user');
  return user;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  return children;
}
