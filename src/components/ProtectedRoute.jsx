import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

/**
 * Guard routes to ensure authentication and correct user roles.
 */
const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem('auth_token');
  const role = localStorage.getItem('user_role');

  if (!token) {
    // Not logged in, redirect to login page
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Logged in but doesn't have the required role, redirect appropriately
    if (role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (role === 'driver') {
      // Driver does not have settings, will navigate to driver page in the future
      return <Navigate to="/login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
