import { api } from '../api/client';

/**
 * API service layer: one place that knows endpoint URLs.
 * Components and hooks never call axios directly.
 */

/** Drops empty query params so the URL only carries filters that are actually set. */
const clean = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

/** Standard CRUD endpoints. `list` keeps { data, pagination }; the rest return `data`. */
const createResourceApi = (path) => ({
  list: (params) => api.get(path, { params: clean(params) }),
  get: (id) => api.get(`${path}/${id}`).then((r) => r.data),
  create: (body) => api.post(path, body).then((r) => r.data),
  update: (id, body) => api.patch(`${path}/${id}`, body).then((r) => r.data),
  remove: (id) => api.delete(`${path}/${id}`),
});

export const authService = {
  login: (body) => api.post('/auth/login', body).then((r) => r.data),
  register: (body) => api.post('/auth/register', body).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (body) => api.post('/auth/reset-password', body).then((r) => r.data),
  changePassword: (body) => api.patch('/auth/change-password', body).then((r) => r.data),
};

export const documentService = {
  ...createResourceApi('/documents'),
  /** Fetches the file as a Blob (the endpoint requires the auth header, so plain links won't work). */
  fetchFile: (id) => api.get(`/documents/${id}/file`, { responseType: 'blob' }).then((r) => r.data),
};

export const contactService = createResourceApi('/contacts');
export const instructionService = createResourceApi('/instructions');
export const reminderService = createResourceApi('/reminders');

export const medicalService = {
  get: () => api.get('/medical').then((r) => r.data),
  save: (body) => api.put('/medical', body).then((r) => r.data),
  clear: () => api.delete('/medical'),
};

export const profileService = {
  update: (body) => api.patch('/profile', body).then((r) => r.data),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append('avatar', file);
    return api.put('/profile/avatar', form).then((r) => r.data);
  },
  removeAvatar: () => api.delete('/profile/avatar').then((r) => r.data),
  updatePreferences: (body) => api.patch('/profile/preferences', body).then((r) => r.data),
  deleteAccount: (password) => api.delete('/profile', { data: { password } }),
};

export const dashboardService = {
  summary: () => api.get('/dashboard').then((r) => r.data),
};

export const activityService = {
  list: (params) => api.get('/activity', { params: clean(params) }),
};

export const notificationService = {
  list: () => api.get('/notifications').then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  clear: () => api.delete('/notifications'),
};

export const searchService = {
  search: (q) => api.get('/search', { params: { q } }).then((r) => r.data),
};
