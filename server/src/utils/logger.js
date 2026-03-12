/**
 * Structured logger utility.
 * Outputs JSON in production for log-aggregation compatibility.
 * Outputs human-readable strings in development.
 *
 * @module logger
 */

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

/**
 * Format a structured log entry.
 * @param {'INFO'|'WARN'|'ERROR'|'DEBUG'} level
 * @param {string} message
 * @param {Record<string, unknown>} meta
 */
function formatEntry(level, message, meta) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };
  return IS_PRODUCTION ? JSON.stringify(entry) : `[${level}] ${entry.timestamp} - ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
}

const logger = {
  /** @param {string} message @param {Record<string, unknown>} [meta] */
  info(message, meta = {}) {
    console.log(formatEntry('INFO', message, meta));
  },
  /** @param {string} message @param {Record<string, unknown>} [meta] */
  warn(message, meta = {}) {
    console.warn(formatEntry('WARN', message, meta));
  },
  /** @param {string} message @param {Record<string, unknown>} [meta] */
  error(message, meta = {}) {
    console.error(formatEntry('ERROR', message, meta));
  },
  /** @param {string} message @param {Record<string, unknown>} [meta] */
  debug(message, meta = {}) {
    if (!IS_PRODUCTION) {
      console.debug(formatEntry('DEBUG', message, meta));
    }
  },
};

module.exports = logger;
