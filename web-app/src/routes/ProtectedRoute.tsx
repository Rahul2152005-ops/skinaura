import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import type { UserRole } from '../types';

export function ProtectedRoute({
  children,
  allowedRole,
}: {
  children: React.ReactNode;
  allowedRole?: UserRole;
}) {
  const { isAuthenticated, session } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRole && session.role !== allowedRole) {
    const fallback = session.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}
