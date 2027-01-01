import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setCsrfToken, setUnauthorizedHandler } from './api';

const AuthContext = createContext(null);

// Where each role lands after login/register when no ?next= target applies.
export function roleHome(role) {
  if (role === 'owner') return '/my-listings';
  if (role === 'admin') return '/admin';
  return '/rooms'; // student + fallback
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((data) => {
    setUser(data ? { id: data.id, name: data.name, email: data.email, role: data.role } : null);
    setCsrfToken(data?.csrf ?? null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      applySession(await api('auth/me.php'));
    } catch {
      applySession(null);
    } finally {
      setLoading(false);
    }
  }, [applySession]);

  useEffect(() => {
    setUnauthorizedHandler(() => applySession(null));
    refresh();
  }, [refresh, applySession]);

  const login = useCallback(async (email, password) => {
    const res = await api('auth/login.php', { method: 'POST', body: { email, password } });
    setCsrfToken(res.csrf);
    await refresh();
    return res;
  }, [refresh]);

  const register = useCallback(async ({ name, email, password, role }) => {
    await api('auth/register.php', { method: 'POST', body: { name, email, password, role } });
    return login(email, password);
  }, [login]);

  const logout = useCallback(async () => {
    try {
      await api('auth/logout.php', { method: 'POST' });
    } finally {
      applySession(null);
    }
  }, [applySession]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
