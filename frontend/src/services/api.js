import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(
          `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
          { refreshToken }
        );
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──────────────────────────
export const authAPI = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  verifyEmail: (token) => api.get(`/auth/verify/${token}`),
};

// ── Tasks ──────────────────────────
export const tasksAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  get: (id) => api.get(`/tasks/${id}`),
  create: (d) => api.post('/tasks', d),
  update: (id, d) => api.put(`/tasks/${id}`, d),
  delete: (id) => api.delete(`/tasks/${id}`),
  assign: (id, userIds) => api.post(`/tasks/${id}/assign`, { userIds }),
  addComment: (id, text) => api.post(`/tasks/${id}/comment`, { text }),
  getTemplates: () => api.get('/tasks?isTemplate=true'),
  createFromTemplate: (id, data) => api.post(`/tasks/${id}/from-template`, data),
};

// ── Resources ──────────────────────
export const resourcesAPI = {
  getAll: (params) => api.get('/resources', { params }),
  create: (d) => api.post('/resources', d),
  update: (id, d) => api.put(`/resources/${id}`, d),
  delete: (id) => api.delete(`/resources/${id}`),
  allocate: (id, d) => api.post(`/resources/${id}/allocate`, d),
};

// ── Teams ──────────────────────────
export const teamsAPI = {
  getAll: () => api.get('/teams'),
  create: (d) => api.post('/teams', d),
  update: (id, d) => api.put(`/teams/${id}`, d),
  addMember: (id, userId) => api.post(`/teams/${id}/members`, { userId }),
};

// ── Users ──────────────────────────
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  update: (id, d) => api.put(`/users/${id}`, d),
  getPerformance: (id) => api.get(`/users/${id}/performance`),
};

// ── Dashboard ──────────────────────
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

// ── Reports ──────────────────────
export const reportsAPI = {
  getAll: () => api.get('/reports'),
  generate: (d) => api.post('/reports/generate', d),
};

// ── Workflows ─────────────────────
export const workflowsAPI = {
  getAll: () => api.get('/workflows'),
  create: (d) => api.post('/workflows', d),
  update: (id, d) => api.put(`/workflows/${id}`, d),
};

// ── Webhooks ──────────────────────
export const webhooksAPI = {
  getAll: () => api.get('/webhooks'),
  create: (d) => api.post('/webhooks', d),
  update: (id, d) => api.put(`/webhooks/${id}`, d),
  delete: (id) => api.delete(`/webhooks/${id}`),
};
