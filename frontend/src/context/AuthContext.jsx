import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Al cargar la app, revisamos si hay un token guardado
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          // Intentar obtener el perfil del usuario validando el token
          const response = await api.get('/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error("Token inválido o expirado", error);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (codigo_estudiante, password) => {
    try {
      // Importante: usamos /login con JSON
      const response = await api.post('/auth/login', {
        identificador: codigo_estudiante, 
        password: password
      });

      const { access_token, refresh_token, usuario } = response.data;
      
      localStorage.setItem('access_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      setUser(usuario);
      return { success: true, role: usuario.rol };
    } catch (error) {
      console.error("Error en login:", error);
      const message = error.response?.data?.detail || "Error de conexión";
      return { success: false, message };
    }
  };

  const extractErrorMessage = (error, fallback = "Error de conexión") => {
    if (error.response?.data?.detail) {
      if (typeof error.response.data.detail === 'string') {
        return error.response.data.detail;
      }
      if (Array.isArray(error.response.data.detail)) {
        return error.response.data.detail.map(err => err.msg).join(', ');
      }
    }
    return fallback;
  };

  const registerUser = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return {
        success: true,
        requiresVerification: response.data.requires_verification ?? true,
        email: response.data.email,
        devCode: response.data.dev_code || null,
        message: response.data.message,
      };
    } catch (error) {
      console.error("Error en registro:", error);
      return { success: false, message: extractErrorMessage(error) };
    }
  };

  const verifyRegistration = async (email, codigo) => {
    try {
      const response = await api.post('/auth/verify-registration', { email, codigo });
      const { access_token, refresh_token, usuario } = response.data;

      localStorage.setItem('access_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      setUser(usuario);
      return { success: true, role: usuario.rol };
    } catch (error) {
      console.error("Error al verificar código:", error);
      return { success: false, message: extractErrorMessage(error) };
    }
  };

  const resendVerificationCode = async (email) => {
    try {
      const response = await api.post('/auth/resend-verification', { email });
      return {
        success: true,
        devCode: response.data.dev_code || null,
        message: response.data.message,
      };
    } catch (error) {
      console.error("Error al reenviar código:", error);
      return { success: false, message: extractErrorMessage(error) };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
  };

  // Permite actualizar los datos del usuario en memoria (ej. tras cambiar foto de perfil)
  const updateUser = (updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, registerUser, verifyRegistration, resendVerificationCode, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
