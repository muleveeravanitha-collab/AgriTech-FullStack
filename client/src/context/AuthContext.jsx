import { createContext, useCallback, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

export const AuthContext = createContext(null);

export const ROLE_LABELS = {
  farmer: 'Farmer',
  customer: 'Customer',
  agricultural_shop: 'Agricultural Shop',
  juice_business: 'Juice Business',
  goshala: 'Goshala',
  landowner: 'Landowner',
  admin: 'Administrator',
};

export function getDashboardPathByRole(role) {
  switch (role) {
    case 'farmer':
      return '/dashboard/farmer';
    case 'customer':
      return '/dashboard/customer';
    case 'agricultural_shop':
      return '/dashboard/shop';
    case 'juice_business':
      return '/dashboard/juice';
    case 'goshala':
      return '/dashboard/goshala';
    case 'landowner':
      return '/dashboard/landowner';
    case 'admin':
      return '/dashboard/admin';
    default:
      return '/login';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('agritech_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await authAPI.getMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem('agritech_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('agritech_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    localStorage.setItem('agritech_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await authAPI.updateProfile(payload);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('agritech_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        updateProfile,
        logout,
        reloadUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
