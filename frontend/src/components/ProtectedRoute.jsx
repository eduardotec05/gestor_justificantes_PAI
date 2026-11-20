import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--rose-700)' }}></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si allowedRoles existe y el rol del usuario no está incluido
  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    // Redirigir según el rol
    if (user.rol === 'estudiante') {
      return <Navigate to="/home-student" replace />;
    } else if (user.rol === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (user.rol === 'coordinador') {
      return <Navigate to="/home-coord" replace />;
    }
  }

  return children;
}
