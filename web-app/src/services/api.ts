import axios from 'axios';
import { clearStoredSession, getStoredSession } from '../utils/storage';

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const apiClient = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  headers: {
    Accept: 'application/json',
  },
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const session = getStoredSession();
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url || '';
    const isAuthRequest =
      url.includes('/token/') ||
      url.includes('/register/') ||
      url.includes('/simple-reset-password/');

    if (status === 401 && !isAuthRequest) {
      clearStoredSession();
      if (window.location.pathname !== '/login') {
        window.dispatchEvent(new CustomEvent('skinaura:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);
