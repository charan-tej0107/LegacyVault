import axios from 'axios';
import { tokenStorage } from '../utils/storage';

export const UNAUTHORIZED_EVENT = 'lv:unauthorized';

/**
 * Single Axios instance for the whole app.
 * - Adds the JWT to every request.
 * - Unwraps responses to the API envelope: { success, message, data, pagination }.
 * - Normalises errors to `Error` objects with { status, errors } so UI code
 *   can show `error.message` and map field errors into forms.
 */
// In production the API lives on another host (e.g. Render); VITE_API_URL points at it.
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

/** Turn a server-relative path such as /uploads/avatars/x.jpg into a URL on the API host. */
export const assetUrl = (path) => (path && path.startsWith('/') ? `${API_ORIGIN}${path}` : path);

export const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => (response.config.responseType === 'blob' ? response : response.data),
  (error) => {
    const status = error.response?.status;
    let message = error.response?.data?.message;
    if (!message) {
      message = error.request ? 'Cannot reach the server. Check your connection and try again.' : error.message;
    }

    // Session expired / token revoked: let the auth context log the user out.
    if (status === 401 && tokenStorage.get()) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    const normalized = new Error(message);
    normalized.status = status;
    normalized.errors = error.response?.data?.errors;
    return Promise.reject(normalized);
  },
);
