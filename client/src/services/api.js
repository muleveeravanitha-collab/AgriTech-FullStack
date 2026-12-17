import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agritech_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message || error.message || 'An unexpected error occurred.';
    return Promise.reject(new Error(message));
  }
);

export function resolveImageUrl(url) {
  if (!url) {
    return 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80';
  }
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE}${url.startsWith('/') ? url : `/${url}`}`;
}

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  getNotifications: () => api.get('/users/notifications'),
};

export const statsAPI = {
  getPublic: () => api.get('/stats/public'),
  getFarmerAnalytics: () => api.get('/stats/farmer'),
};

export const produceAPI = {
  getAll: (params) => api.get('/produce', { params }),
  getById: (id) => api.get(`/produce/${id}`),
  getMy: () => api.get('/produce/my'),
  create: (formData) =>
    api.post('/produce', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) => {
    const isFormData = data instanceof FormData;
    return api.put(`/produce/${id}`, data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
  },
  remove: (id) => api.delete(`/produce/${id}`),
};

export const dealAPI = {
  getAll: (params) => api.get('/deals', { params }),
  getMy: () => api.get('/deals/my'),
  create: (data) => {
    const isFormData = data instanceof FormData;
    return api.post('/deals', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
  },
  update: (id, data) => api.put(`/deals/${id}`, data),
  remove: (id) => api.delete(`/deals/${id}`),
};

export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getMy: () => api.get('/orders/my'),
  getIncoming: () => api.get('/orders/incoming'),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
};

export const landAPI = {
  getAll: (params) => api.get('/lands', { params }),
  getById: (id) => api.get(`/lands/${id}`),
  getMy: () => api.get('/lands/my'),
  create: (data) => {
    const isFormData = data instanceof FormData;
    return api.post('/lands', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
  },
  update: (id, data) => {
    const isFormData = data instanceof FormData;
    return api.put(`/lands/${id}`, data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
  },
  remove: (id) => api.delete(`/lands/${id}`),
};

export const leaseAPI = {
  create: (data) => api.post('/leases', data),
  getMy: () => api.get('/leases/my'),
  getIncoming: () => api.get('/leases/incoming'),
  updateStatus: (id, data) => api.patch(`/leases/${id}/status`, data),
};

export const complaintAPI = {
  create: (data) => api.post('/complaints', data),
  getMy: () => api.get('/complaints/my'),
  track: (code) => api.get(`/complaints/track/${encodeURIComponent(code)}`),
  updateStatus: (id, data) => api.patch(`/complaints/${id}/status`, data),
};

export const adminAPI = {
  getOverview: () => api.get('/admin/overview'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getOrders: () => api.get('/admin/orders'),
  getComplaints: () => api.get('/admin/complaints'),
  getLeases: () => api.get('/admin/leases'),
  getDeals: () => api.get('/admin/deals'),
};

export default api;
