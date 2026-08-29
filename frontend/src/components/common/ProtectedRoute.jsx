import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AccessDenied } from '../../pages/AccessDenied';
import { isAuthorizedForRole, hasPermission } from '../../utils/permissions';

export const ProtectedRoute = ({ children, requiredRole, requiredPermission }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-xs font-semibold text-[#64748B]">
        Verifying authorization claims...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && !isAuthorizedForRole(user.role, Array.isArray(requiredRole) ? requiredRole : [requiredRole])) {
    return <AccessDenied requiredRole={requiredRole} />;
  }

  if (requiredPermission && !hasPermission(user.role, requiredPermission)) {
    return <AccessDenied requiredPermission={requiredPermission} />;
  }

  return children;
};
