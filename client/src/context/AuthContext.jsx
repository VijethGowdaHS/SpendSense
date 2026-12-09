import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('spendsense_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const persistSession = (token, userData) => {
    localStorage.setItem('spendsense_token', token);
    localStorage.setItem('spendsense_user', JSON.stringify(userData));
    setUser(userData);
  };

  const clearSession = useCallback(() => {
    localStorage.removeItem('spendsense_token');
    localStorage.removeItem('spendsense_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('spendsense_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        if (res.data?.user) {
          localStorage.setItem('spendsense_user', JSON.stringify(res.data.user));
          setUser(res.data.user);
        }
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    verifyToken();
  }, [clearSession]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    persistSession(res.data.token, res.data.user);
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    persistSession(res.data.token, res.data.user);
    return res.data;
  };

  const updateProfile = async (updates) => {
    const res = await api.put('/auth/profile', updates);
    if (res.data?.user) {
      localStorage.setItem('spendsense_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
    }
    return res.data;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        currency: user?.currency || 'INR',
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
