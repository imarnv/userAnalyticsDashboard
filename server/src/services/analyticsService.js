/**
 * Analytics Service — Business logic, caching, and validation.
 *
 * @module services/analyticsService
 */

/**
 * @typedef {import('../models/analyticsModel').AnalyticsFilters} AnalyticsFilters
 * @typedef {import('../models/analyticsModel').OverviewData} OverviewData
 * @typedef {import('../models/analyticsModel').FunnelResult} FunnelResult
 * @typedef {import('../models/analyticsModel').UserAnalyticsResult} UserAnalyticsResult
 */

const {
  getOverviewData,
  getFunnelData,
  getUserAnalyticsData,
  getRevenueTrendData,
  getDetailedAnalyticsData,
} = require('../models/analyticsModel');
const cache = require('../utils/cache');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');
const {
  CACHE_TTL_SECONDS,
  MAX_DATE_RANGE_DAYS,
  MAX_REVENUE_MONTHS,
  DEFAULT_REVENUE_MONTHS,
  ALLOWED_FILTER_VALUES,
} = require('../utils/constants');

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Build a deterministic cache key with a null-safe placeholder.
 * @param {...(string|number|null|undefined)} parts
 * @returns {string}
 */
function buildCacheKey(...parts) {
  return parts.map((p) => (p == null || p === '' ? '__NULL__' : String(p))).join(':');
}

/**
 * Validate ISO date range: start <= end, span <= MAX_DATE_RANGE_DAYS.
 * @param {string|undefined} startDate
 * @param {string|undefined} endDate
 * @throws {AppError} 400 on invalid range
 */
function validateDateRange(startDate, endDate) {
  if (!startDate || !endDate) return;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new AppError('Invalid date format', 400);
  }
  if (start > end) {
    throw new AppError('startDate must be before or equal to endDate', 400);
  }
  const diffDays = (end - start) / (1000 * 60 * 60 * 24);
  if (diffDays > MAX_DATE_RANGE_DAYS) {
    throw new AppError(`Date range cannot exceed ${MAX_DATE_RANGE_DAYS} days`, 400);
  }
}

/**
 * Validate filter values against server-side whitelist.
 * Rejects any value not in ALLOWED_FILTER_VALUES.
 *
 * @param {Object} filters
 * @throws {AppError} 400 on invalid value
 */
function validateFilters(filters = {}) {
  for (const [key, allowedSet] of Object.entries(ALLOWED_FILTER_VALUES)) {
    const value = filters[key];
    if (value && !allowedSet.has(value)) {
      throw new AppError(`Invalid value "${value}" for filter "${key}"`, 400);
    }
  }
}

// ─── Service methods ─────────────────────────────────────────────────────────

/** @returns {Promise<OverviewData>} */
async function getOverview() {
  const cacheKey = buildCacheKey('analytics', 'overview');
  const cached = cache.get(cacheKey);
  if (cached) { logger.debug(`Cache HIT: ${cacheKey}`); return cached; }
  const data = await getOverviewData();
  cache.set(cacheKey, data, CACHE_TTL_SECONDS.OVERVIEW);
  return data;
}

/**
 * @param {string} [startDate] - ISO-8601 date
 * @param {string} [endDate]   - ISO-8601 date
 * @returns {Promise<FunnelResult>}
 */
async function getFunnel(startDate, endDate) {
  validateDateRange(startDate, endDate);
  const cacheKey = buildCacheKey('analytics', 'funnel', startDate, endDate);
  const cached = cache.get(cacheKey);
  if (cached) { logger.debug(`Cache HIT: ${cacheKey}`); return cached; }
  const data = await getFunnelData(startDate, endDate);
  cache.set(cacheKey, data, CACHE_TTL_SECONDS.FUNNEL);
  return data;
}

/**
 * @param {string} [startDate] - ISO-8601 date
 * @param {string} [endDate]   - ISO-8601 date
 * @param {AnalyticsFilters} [filters]
 * @returns {Promise<UserAnalyticsResult>}
 */
async function getUserAnalytics(startDate, endDate, filters = {}) {
  validateDateRange(startDate, endDate);
  validateFilters(filters);
  const { country, city, userType, authProvider } = filters;
  const cacheKey = buildCacheKey('analytics', 'users', startDate, endDate, country, city, userType, authProvider);
  const cached = cache.get(cacheKey);
  if (cached) { logger.debug(`Cache HIT: ${cacheKey}`); return cached; }
  const data = await getUserAnalyticsData(startDate, endDate, filters);
  cache.set(cacheKey, data, CACHE_TTL_SECONDS.USER_ANALYTICS);
  return data;
}

/**
 * @param {number|string} months
 * @returns {Promise<Array<{month: string, revenue: number}>>}
 */
async function getRevenueTrend(months) {
  const safeMonths = Math.min(
    Math.max(parseInt(months) || DEFAULT_REVENUE_MONTHS, 1),
    MAX_REVENUE_MONTHS,
  );
  const cacheKey = buildCacheKey('analytics', 'revenue', safeMonths);
  const cached = cache.get(cacheKey);
  if (cached) { logger.debug(`Cache HIT: ${cacheKey}`); return cached; }
  const data = await getRevenueTrendData(safeMonths);
  cache.set(cacheKey, data, CACHE_TTL_SECONDS.REVENUE);
  return data;
}

/** @returns {Promise<Object>} */
async function getDetailedAnalytics() {
  const cacheKey = buildCacheKey('analytics', 'detailed');
  const cached = cache.get(cacheKey);
  if (cached) { logger.debug(`Cache HIT: ${cacheKey}`); return cached; }
  const data = await getDetailedAnalyticsData();
  cache.set(cacheKey, data, CACHE_TTL_SECONDS.DETAILED);
  return data;
}

/** Invalidate all analytics cache entries.
 * @returns {void}
 */
function invalidateAnalyticsCache() {
  cache.delByPrefix('analytics:');
  logger.info('Analytics cache invalidated');
}

module.exports = {
  getOverview,
  getFunnel,
  getUserAnalytics,
  getRevenueTrend,
  getDetailedAnalytics,
  invalidateAnalyticsCache,
};
