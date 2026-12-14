import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  registerUser as registerRequest,
  loginUser as loginRequest,
  logoutUser as logoutRequest,
  getCurrentUser,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await getCurrentUser();
      if (data?.status === 'success' && data?.user) {
        setUser(data.user);
        return data.user;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore session from HTTP-only cookie on mount
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const register = async (formData) => {
    const data = await registerRequest(formData);
    if (data?.status === 'success' && data?.user) {
      setUser(data.user);
    }
    return data;
  };

  const login = async (credentials) => {
    const data = await loginRequest(credentials);
    if (data?.status === 'success' && data?.user) {
      setUser(data.user);
    }
    return data;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading,
    register,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
