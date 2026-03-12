/**
 * AppError — Centralized custom error class.
 * Always produces a proper Error instance with HTTP status code.
 *
 * @class AppError
 * @extends Error
 * @param {string} message — Client-safe error description
 * @param {number} statusCode — HTTP status (4xx / 5xx)
 * @param {boolean} [isOperational=true] — true = expected (show message), false = bug (generic 500)
 */
class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
