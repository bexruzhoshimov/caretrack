const logger = require('../utils/logger');

// 404 handler - mounted last
function notFoundHandler(req, res) {
  res.status(404).json({
    error: true,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    status: 404,
  });
}

// Centralized error handler - must accept 4 args
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Internal server error.';

  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -`, err);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} - ${status}: ${message}`);
  }

  res.status(status).json({
    error: true,
    message,
    status,
    ...(err.details ? { details: err.details } : {}),
  });
}

module.exports = { notFoundHandler, errorHandler };
