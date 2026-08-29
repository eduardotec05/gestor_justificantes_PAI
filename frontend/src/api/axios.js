import axios from 'axios';

const api = axios.create({
  baseURL: `http://${window.location.hostname}:8000/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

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
