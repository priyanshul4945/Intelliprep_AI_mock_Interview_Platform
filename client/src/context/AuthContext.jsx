import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { getApiError } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      return data.user;
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 404) setUser(null);
      throw error;
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get('/auth/me')
      .then(({ data }) => { if (active) setUser(data.user); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    try {
      const { data } = await api.post('/auth/login', credentials);
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw new Error(getApiError(error, 'Unable to sign in.'));
    }
  }, []);

  const register = useCallback(async (details) => {
    try {
      const { data } = await api.post('/auth/register', details);
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw new Error(getApiError(error, 'Unable to create your account.'));
    }
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch { /* Clear local auth state even if the API is unavailable. */ } finally { setUser(null); }
  }, []);

  const updateUser = useCallback((nextUser) => setUser(nextUser), []);

  const value = useMemo(() => ({ user, loading, login, register, logout, refreshUser, updateUser }), [user, loading, login, register, logout, refreshUser, updateUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider.');
  return context;
}
