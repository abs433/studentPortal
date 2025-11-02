import React, { useState, useMemo, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import Login from './components/pages/Login';
import Dashboard from './components/pages/Dashboard';
import StudentsList from './components/pages/StudentsList';
import StudentProfile from './components/pages/StudentProfile';
import Courses from './components/pages/Courses';
import Campuses from './components/pages/Campuses';
import Settings from './components/pages/Settings';
import TeachersList from './components/pages/TeachersList';
import LandingPage from './components/pages/LandingPage';
import { Role } from './types';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

const AppContent: React.FC = () => {
  const auth = React.useContext(AuthContext);

  if (auth.loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
        <div className="text-xl font-semibold text-gray-700 dark:text-gray-200">Loading...</div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Routes>
        {!auth.user ? (
          <>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        ) : (
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" />} />

            {/* Dashboard redirects students to their profile */}
            <Route path="/dashboard" element={
              auth.user.role === Role.STUDENT
                ? <Navigate to="/profile" />
                : <Dashboard />
            } />
            
            {/* Student's own profile page */}
            {auth.user.role === Role.STUDENT && (
                <Route path="/profile" element={<StudentProfile />} />
            )}

            {/* Admin & Campus Manager Routes */}
            {[Role.SUPER_ADMIN, Role.CAMPUS_MANAGER].includes(auth.user.role) && (
              <>
                <Route path="/students" element={<StudentsList />} />
                <Route path="/students/:id" element={<StudentProfile />} />
                <Route path="/teachers" element={<TeachersList />} />
                <Route path="/courses" element={<Courses />} />
              </>
            )}

            {/* Super Admin Only Routes */}
            {auth.user.role === Role.SUPER_ADMIN && (
              <Route path="/campuses" element={<Campuses />} />
            )}
            
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Route>
        )}
      </Routes>
    </HashRouter>
  );
};

export default App;