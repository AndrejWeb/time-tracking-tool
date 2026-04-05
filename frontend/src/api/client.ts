import axios from 'axios';
import type { Router } from 'vue-router';

let routerInstance: Router | null = null;

export function setRouter(router: Router) {
  routerInstance = router;
}

const client = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRedirecting = false;

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isRedirecting) {
      isRedirecting = true;
      localStorage.removeItem('token');
      if (routerInstance) {
        routerInstance.replace({ name: 'login' }).finally(() => {
          isRedirecting = false;
        });
      } else {
        isRedirecting = false;
      }
    }
    return Promise.reject(error);
  }
);

export function stripEmpty(params: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== null && value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export default client;
