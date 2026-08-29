/**
 * Middleware to restrict access based on user role(s).
 * @param  {...string} allowedRoles - e.g. 'ADMIN', 'ORGANIZER', 'JUDGE'
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized: No active user session' });
    }

    const userRole = req.user.role ? req.user.role.toUpperCase() : 'PARTICIPANT';
    const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());

    // ADMIN always has top-level permissions
    if (userRole === 'ADMIN' || normalizedAllowed.includes(userRole)) {
      return next();
    }

    return res.status(403).json({
      message: `Access denied. Required role: [${allowedRoles.join(', ')}], Current role: ${req.user.role}`,
    });
  };
};

module.exports = { requireRole };
