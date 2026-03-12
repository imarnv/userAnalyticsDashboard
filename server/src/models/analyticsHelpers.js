/**
 * Shared date and number utilities for analytics models.
 *
 * @module models/analyticsHelpers
 */

/**
 * @typedef {Object} DateRange
 * @property {Date} start
 * @property {Date} end
 */

/**
 * @typedef {Object} TodayRange
 * @property {Date} today  - midnight today
 * @property {Date} tomorrow - midnight tomorrow (exclusive upper bound)
 */

/**
 * Return { start, end } Date objects for a given ISO string pair.
 * Falls back to `defaultDays` lookback when values are absent.
 *
 * @param {string|undefined} startDate - ISO-8601 string
 * @param {string|undefined} endDate   - ISO-8601 string
 * @param {number} defaultDays
 * @returns {DateRange}
 */
function getDateRange(startDate, endDate, defaultDays) {
  const start = startDate
    ? new Date(startDate)
    : new Date(Date.now() - defaultDays * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate) : new Date();
  return { start, end };
}

/**
 * Convert Prisma Decimal / BigInt / number to a plain JS number.
 * @param {import('@prisma/client').Prisma.Decimal|BigInt|number|null} value
 * @returns {number}
 */
function toSafeNumber(value) {
  if (value == null) return 0;
  return parseFloat(String(value));
}

/**
 * Return today 00:00 and tomorrow 00:00 (exclusive upper bound).
 * @returns {TodayRange}
 */
function getTodayRange() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { today, tomorrow };
}

/**
 * Calculate drop-off percentage between two funnel steps.
 * Returns null when previous step has zero count (undefined rate).
 *
 * @param {number} current
 * @param {number} previous
 * @returns {number|null}
 */
function calculateDropOff(current, previous) {
  if (previous === 0) return null;
  return Math.round(((previous - current) / previous) * 100);
}

module.exports = { getDateRange, toSafeNumber, getTodayRange, calculateDropOff };
