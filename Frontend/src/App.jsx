import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/shared/Login.jsx';
import './App.css';
import PendingReqView from './pages/Coordinación/PendingReqView.jsx';
import HomepageCoord from './pages/Coordinación/HomepageCoord.jsx';
import UserProfileView from './pages/shared/UserProfileView.jsx';
import ProfileMenu from './components/ProfileMenu.jsx';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home-coord" element={<HomepageCoord />} />
        <Route path="/profile" element={<UserProfileView />} />
        <Route path="/pending-requests" element={<PendingReqView />} />
      </Routes>
    </Router>
  );
}

export default App;
