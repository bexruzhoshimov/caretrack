const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Verifies the Authorization: Bearer <token> header,
 * decodes the JWT and attaches the payload to req.user.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      error: true,
      message: 'Authentication required: missing or malformed Authorization header.',
      status: 401,
    });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      error: true,
      message: 'Invalid or expired token.',
      status: 401,
    });
  }
}

module.exports = { authenticate };
