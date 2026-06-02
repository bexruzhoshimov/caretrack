/**
 * Role-Based Access Control middleware.
 * Use AFTER `authenticate` so req.user is populated.
 *
 * Examples:
 *   requireRole('admin')                 // admin only
 *   requireRole('admin', 'clinician')    // admin and clinician
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: true,
        message: 'Authentication required.',
        status: 401,
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: true,
        message: `Forbidden: requires one of [${allowedRoles.join(', ')}], your role is '${req.user.role}'.`,
        status: 403,
      });
    }

    return next();
  };
}

module.exports = { requireRole };
