import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import { apiClient } from '../services/apiClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);

  const checkAuth = useCallback(async () => {
    try {
      const response = await apiClient.get('/auth/get-me');
      setUser(response.user);
      setStatus('authenticated');
    } catch (error) {
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    await checkAuth();
    return response;
  }, [checkAuth]);

  const register = useCallback(async (username, email, password) => {
    const response = await apiClient.post('/auth/register', { username, email, password });
    await checkAuth();
    return response;
  }, [checkAuth]);

  const logout = useCallback(async () => {
    await apiClient.post('/auth/logout');
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const value = useMemo(() => ({ status, user, login, register, logout }), [status, user, login, register, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  const { status, user, ...rest } = context;
  return {
    ...rest,
    status,
    user,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
  };
};