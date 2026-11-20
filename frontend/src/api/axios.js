import axios from 'axios';

const rawBasePath = import.meta.env.VITE_BASE_PATH || '';
const cleanBasePath = rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/$/, '') : '';

const defaultApiUrl = import.meta.env.DEV && !import.meta.env.VITE_API_URL
  ? `http://${window.location.hostname}:8000/api/v1`
  : `${cleanBasePath}/api/v1`;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

/**
 * Resuelve la URL pública de un archivo estático (/uploads/...).
 * Soporta despliegue en raíz (/), bajo subruta (/sijaf) o desarrollo local (:8000).
 */
export const resolveAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    // En producción bajo HTTPS o subruta, normalizar URLs legacy que hayan quedado con localhost:8000
    if (!import.meta.env.DEV && (path.includes('localhost:8000') || path.includes('127.0.0.1:8000'))) {
      const idx = path.indexOf('/uploads/');
      if (idx !== -1) {
        return `${cleanBasePath}${path.slice(idx)}`;
      }
    }
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (import.meta.env.DEV && !import.meta.env.VITE_API_URL) {
    return `http://${window.location.hostname}:8000${normalizedPath}`;
  }
  if (cleanBasePath && normalizedPath.startsWith(`${cleanBasePath}/`)) {
    return normalizedPath;
  }
  return `${cleanBasePath}${normalizedPath}`;
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor opcional para manejar errores globales (ej: token expirado)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si el error es 401 Unauthorized, podríamos querer desloguear
    // Sin embargo, para no crear dependencias circulares, 
    // el AuthContext u otro hook debe manejar esto a través de eventos, 
    // o simplemente limpiar localStorage aquí:
    if (error.response && error.response.status === 401) {
      // localStorage.removeItem('access_token');
      // localStorage.removeItem('user');
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
