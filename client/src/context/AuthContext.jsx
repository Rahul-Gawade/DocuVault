import React, { useState, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContextObject';
import { authApi, setAuthToken, getAuthToken } from '../utils/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()));

  const checkAuth = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await authApi.me();
      setUser(res.user);
    } catch (err) {
      console.warn('Failed to restore session:', err.message);
      setAuthToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    let ignore = false;
    authApi.me()
      .then((res) => {
        if (!ignore) {
          setUser(res.user);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.warn('Failed to restore session:', err.message);
          setAuthToken(null);
          setUser(null);
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    setAuthToken(res.token);
    setUser(res.user);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await authApi.register(name, email, password);
    setAuthToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;

