const env = require('./config/env');
const { initialize } = require('./config/database');
const app = require('./app');
const logger = require('./utils/logger');

// Initialize DB (run migrations + seed if empty) before starting the server.
try {
  initialize();
} catch (err) {
  logger.error('Failed to initialize database:', err);
  process.exit(1);
}

const server = app.listen(env.PORT, () => {
  logger.success(`CareTrack MRMS API running on http://localhost:${env.PORT}`);
  logger.info(`Environment: ${env.NODE_ENV}`);
  logger.info(`CORS origin: ${env.CORS_ORIGIN}`);
});

// Graceful shutdown
function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down...`);
  server.close(() => {
    logger.info('HTTP server closed.');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
