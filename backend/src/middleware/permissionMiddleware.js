const { hasPermission } = require('../utils/permissions');

/**
 * Middleware to restrict endpoint access by specific permission key.
 * @param {string} permission - e.g. PERMISSIONS.MANAGE_EVENT
 */
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized: Authentication required' });
    }

    // Platform Admin has all permissions
    if (req.user.role === 'ADMIN') {
      return next();
    }

    if (hasPermission(req.user.role, permission)) {
      return next();
    }

    return res.status(403).json({
      message: `Forbidden: Missing required permission [${permission}]. Role: ${req.user.role}`,
    });
  };
};

module.exports = { requirePermission };
