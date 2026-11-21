import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationsProvider } from './context/NotificationsContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/shared/Login.jsx';
import Register from './pages/shared/Register.jsx';
import ForgotPassword from './pages/shared/ForgotPassword.jsx';
import ResetPassword from './pages/shared/ResetPassword.jsx';
import './App.css';
import PendingReqView from './pages/coordinacion/PendingReqView.jsx';
import CheckedReqView from './pages/coordinacion/CheckedReqView.jsx';
import StatsView from './pages/coordinacion/StatsView.jsx';
import HomepageCoord from './pages/coordinacion/HomepageCoord.jsx';
import HomepageStudent from './pages/estudiante/HomepageStudent.jsx';
import StudentsReq from './pages/estudiante/StudentsReq.jsx';
import UserProfileView from './pages/shared/UserProfileView.jsx';
import NewRequestView from './pages/estudiante/NewRequestView.jsx';
import NotificationsView from './pages/shared/NotificationsView.jsx';
import VerifyJustificanteView from './pages/shared/VerifyJustificanteView.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminUsersView from './pages/admin/AdminUsersView.jsx';
import AdminAuditView from './pages/admin/AdminAuditView.jsx';
import AdminCoordinatorsView from './pages/admin/AdminCoordinatorsView.jsx';

function App() {
  const rawBase = import.meta.env.VITE_BASE_PATH || '/';
  const basename = rawBase !== '/' ? rawBase.replace(/\/$/, '') : '/';

  return (
    <AuthProvider>
      <NotificationsProvider>
        <Router basename={basename}>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verificar/:folio" element={<VerifyJustificanteView />} />

            {/* Alias de compatibilidad para enlaces con prefijo /sijaf */}
            <Route path="/sijaf/login" element={<Login />} />
            <Route path="/sijaf/register" element={<Register />} />
            <Route path="/sijaf/forgot-password" element={<ForgotPassword />} />
            <Route path="/sijaf/reset-password" element={<ResetPassword />} />
            <Route path="/sijaf/verificar/:folio" element={<VerifyJustificanteView />} />
            
            {/* Rutas de Administrador */}
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/coordinadores" element={<ProtectedRoute allowedRoles={['admin']}><AdminCoordinatorsView /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsersView /></ProtectedRoute>} />
            <Route path="/admin/auditoria" element={<ProtectedRoute allowedRoles={['admin']}><AdminAuditView /></ProtectedRoute>} />

            {/* Rutas de Coordinador */}
            <Route path="/home-coord" element={<ProtectedRoute allowedRoles={['coordinador', 'admin']}><HomepageCoord /></ProtectedRoute>} />
            <Route path="/pending-requests" element={<ProtectedRoute allowedRoles={['coordinador', 'admin']}><PendingReqView /></ProtectedRoute>} />
            <Route path="/checked-requests" element={<ProtectedRoute allowedRoles={['coordinador', 'admin']}><CheckedReqView /></ProtectedRoute>} />
            <Route path="/stats" element={<ProtectedRoute allowedRoles={['coordinador', 'admin']}><StatsView /></ProtectedRoute>} />
            
            {/* Rutas de Estudiante */}
            <Route path="/home-student" element={<ProtectedRoute allowedRoles={['estudiante']}><HomepageStudent /></ProtectedRoute>} />
            <Route path="/my-requests" element={<ProtectedRoute allowedRoles={['estudiante']}><StudentsReq /></ProtectedRoute>} />
            <Route path="/new-request" element={<ProtectedRoute allowedRoles={['estudiante']}><NewRequestView /></ProtectedRoute>} />
            
            {/* Rutas Compartidas */}
            <Route path="/profile" element={<ProtectedRoute><UserProfileView /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsView /></ProtectedRoute>} />

            {/* Ruta comodín de captura para evitar pantallas en blanco */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </NotificationsProvider>
    </AuthProvider>
  );
}

export default App;
