import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import PlanTrip from './pages/PlanTrip';
import CityExplorer from './pages/CityExplorer';
import SmartAlarm from './pages/SmartAlarm';
import LiveTrip from './pages/LiveTrip';
import Login from './pages/Login';
import { AuthProvider } from './hooks/useAuth';

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-ink text-parchment">
        <Navbar />
        <Sidebar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/plan" element={<PlanTrip />} />
          <Route path="/explore" element={<CityExplorer />} />
          <Route path="/alarm" element={<SmartAlarm />} />
          <Route path="/live" element={<LiveTrip />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
