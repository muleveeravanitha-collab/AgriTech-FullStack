import { authAPI } from './api';

const TOKEN_KEY = 'agritech_token';

export const authService = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
  register: async (payload) => {
    const { data } = await authAPI.register(payload);
    if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
    return data;
  },
  login: async (credentials) => {
    const { data } = await authAPI.login(credentials);
    if (data.token) localStorage.setItem(TOKEN_KEY, data.token);
    return data;
  },
  getCurrentUser: async () => {
    const { data } = await authAPI.getMe();
    return data.user;
  },
  updateProfile: async (payload) => {
    const { data } = await authAPI.updateProfile(payload);
    return data.user;
  },
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
  },
};

export default authService;
