import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/shared/Login.jsx';
import './App.css';
import PendingReqView from './pages/coordinacion/PendingReqView.jsx';
import CheckedReqView from './pages/coordinacion/CheckedReqView.jsx';
import StatsView from './pages/coordinacion/StatsView.jsx';
import HomepageCoord from './pages/coordinacion/HomepageCoord.jsx';
import HomepageStudent from './pages/estudiante/HomepageStudent.jsx';
import StudentsReq from './pages/estudiante/StudentsReq.jsx';
import UserProfileView from './pages/shared/UserProfileView.jsx';
import ProfileMenu from './components/ProfileMenu.jsx';
import NewRequestView from './pages/estudiante/NewRequestView.jsx';
import NotificationsView from './pages/shared/NotificationsView.jsx';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home-coord" element={<HomepageCoord />} />
        <Route path="/home-student" element={<HomepageStudent />} />
        <Route path="/my-requests" element={<StudentsReq />} />
        <Route path="/profile" element={<UserProfileView />} />
        <Route path="/pending-requests" element={<PendingReqView />} />
        <Route path="/checked-requests" element={<CheckedReqView />} />
        <Route path="/stats" element={<StatsView />} />
        <Route path="/new-request" element={<NewRequestView />} />
        <Route path="/notifications" element={<NotificationsView />} />
      </Routes>
    </Router>
  );
}

export default App;
