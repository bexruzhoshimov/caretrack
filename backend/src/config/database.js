const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const env = require('./env');
const logger = require('../utils/logger');

const DB_PATH = path.resolve(__dirname, '../../', env.DATABASE_PATH);
const MIGRATIONS_DIR = path.resolve(__dirname, '../../database/migrations');

// Ensure database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Performance & integrity pragmas
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function runMigrations() {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    logger.warn(`Migrations directory not found at ${MIGRATIONS_DIR}`);
    return;
  }

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    try {
      db.exec(sql);
      logger.success(`Migration applied: ${file}`);
    } catch (err) {
      logger.error(`Migration failed: ${file}`, err.message);
      throw err;
    }
  }
}

function isEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  return userCount === 0;
}

function initialize() {
  runMigrations();

  if (isEmpty()) {
    logger.info('Database is empty - running seed data...');
    // Lazy require to avoid circular dependency at boot
    // eslint-disable-next-line global-require
    const seed = require('../../database/seeds/seed_data');
    seed(db);
    logger.success('Seed data inserted.');
  } else {
    logger.info('Database already populated, skipping seed.');
  }
}

module.exports = { db, initialize };
