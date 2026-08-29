import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SocketProvider } from './context/SocketContext';
import { AuthProvider } from './context/AuthContext';
import { EventProvider } from './context/EventContext';
import { Layout } from './components/common/Layout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Attendees } from './pages/Attendees';
import { Teams } from './pages/Teams';
import { Projects } from './pages/Projects';
import { Judging } from './pages/Judging';
import { Submissions } from './pages/Submissions';
import { Schedule } from './pages/Schedule';
import { CheckIn } from './pages/CheckIn';
import { Broadcasts } from './pages/Broadcasts';
import { Analytics } from './pages/Analytics';
import { Leaderboard } from './pages/Leaderboard';
import { Events } from './pages/Events';
import { CreateEvent } from './pages/CreateEvent';
import { EventRegistration } from './pages/EventRegistration';
import { Profile } from './pages/Profile';
import { AdminUsers } from './pages/AdminUsers';
import { AccessDenied } from './pages/AccessDenied';
import { Home } from './pages/Home';
import { Login } from './pages/Login';

export default function App() {
  return (
    <SocketProvider>
      <AuthProvider>
        <EventProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                className: 'app-card text-xs font-semibold text-[#171717]',
                duration: 4000,
                style: {
                  background: '#FFFFFF',
                  color: '#171717',
                  border: '1px solid #EDE4DE',
                  boxShadow: '0 8px 16px -4px rgba(180, 100, 70, 0.08)',
                },
              }}
            />

            <Routes>
              {/* Standalone Login Route */}
              <Route path="/login" element={<Login />} />

              {/* App Shell Route Wrapper */}
              <Route path="/" element={<Layout />}>
                {/* 1. Universal Dashboard (Adapts to Role & Domain) */}
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />

                {/* 2. Admin & Organizer Protected Routes */}
                <Route
                  path="events/new"
                  element={
                    <ProtectedRoute requiredRole={['ADMIN', 'ORGANIZER']}>
                      <CreateEvent />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="attendees"
                  element={
                    <ProtectedRoute requiredRole={['ADMIN', 'ORGANIZER']}>
                      <Attendees />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="check-in"
                  element={
                    <ProtectedRoute requiredRole={['ADMIN', 'ORGANIZER']}>
                      <CheckIn />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="analytics"
                  element={
                    <ProtectedRoute requiredRole={['ADMIN', 'ORGANIZER']}>
                      <Analytics />
                    </ProtectedRoute>
                  }
                />

                {/* 3. Admin-Only Protected Routes */}
                <Route
                  path="admin/users"
                  element={
                    <ProtectedRoute requiredRole={['ADMIN']}>
                      <AdminUsers />
                    </ProtectedRoute>
                  }
                />

                {/* 4. Judge & Organizer & Admin Protected Routes */}
                <Route
                  path="judging"
                  element={
                    <ProtectedRoute requiredRole={['ADMIN', 'ORGANIZER', 'JUDGE']}>
                      <Judging />
                    </ProtectedRoute>
                  }
                />

                {/* 5. General Authenticated & Event Routes */}
                <Route path="events" element={<Events />} />
                <Route path="teams" element={<Teams />} />
                <Route path="projects" element={<Projects />} />
                <Route path="judging/submissions" element={<Submissions />} />
                <Route path="schedule" element={<Schedule />} />
                <Route path="broadcasts" element={<Broadcasts />} />
                <Route path="leaderboard" element={<Leaderboard />} />
                <Route path="events/:id/register" element={<EventRegistration />} />
                <Route path="profile" element={<Profile />} />
                <Route path="access-denied" element={<AccessDenied />} />
                <Route path="landing" element={<Home />} />
              </Route>

              {/* Fallback to Dashboard */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </EventProvider>
      </AuthProvider>
    </SocketProvider>
  );
}
