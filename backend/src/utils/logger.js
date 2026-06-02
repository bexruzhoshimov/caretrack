/* eslint-disable no-console */
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

function ts() {
  return new Date().toISOString();
}

const logger = {
  info: (...args) => console.log(`${colors.cyan}[INFO]${colors.reset} ${colors.gray}${ts()}${colors.reset}`, ...args),
  warn: (...args) => console.warn(`${colors.yellow}[WARN]${colors.reset} ${colors.gray}${ts()}${colors.reset}`, ...args),
  error: (...args) => console.error(`${colors.red}[ERROR]${colors.reset} ${colors.gray}${ts()}${colors.reset}`, ...args),
  success: (...args) => console.log(`${colors.green}[OK]${colors.reset} ${colors.gray}${ts()}${colors.reset}`, ...args),
  debug: (...args) => {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`${colors.blue}[DEBUG]${colors.reset} ${colors.gray}${ts()}${colors.reset}`, ...args);
    }
  },
};

module.exports = logger;
