import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

/**
 * Conditionally render children only if current user has the required permission.
 * @param {string} permission - The permission key from PERMISSIONS catalog
 * @param {React.ReactNode} fallback - Optional fallback element when unauthorized
 */
export const PermissionGuard = ({ permission, children, fallback = null }) => {
  const { user, isAdmin } = useAuth();

  if (isAdmin) {
    return <>{children}</>;
  }

  if (user && hasPermission(user.role, permission)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};

/**
 * Conditionally render children only if current user possesses one of the allowed roles.
 * @param {string[]} roles - Array of allowed role names (e.g. ['ADMIN', 'ORGANIZER'])
 * @param {React.ReactNode} fallback - Optional fallback element when unauthorized
 */
export const RoleGuard = ({ roles = [], children, fallback = null }) => {
  const { user, isAdmin } = useAuth();

  if (isAdmin) {
    return <>{children}</>;
  }

  const userRole = user?.role?.toUpperCase();
  const normalizedRoles = roles.map((r) => r.toUpperCase());

  if (userRole && normalizedRoles.includes(userRole)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};
