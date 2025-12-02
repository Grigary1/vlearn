// pages/ProtectedRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem('accessToken');
  const userRole = localStorage.getItem('userType'); // 'student' or 'educator'

  // 1. If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 2. If roles are defined, check if the user has the correct role
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // If an educator tries to access a student page, redirect to educator dashboard
    if (userRole === 'educator') {
      return <Navigate to="/educator/dashboard" replace />;
    }
    // If a student tries to access an educator page, redirect to student home
    if (userRole === 'student') {
      return <Navigate to="/" replace />;
    }
  }

  // 3. Authorized: Render the child routes
  return <Outlet />;
};

export default ProtectedRoute;