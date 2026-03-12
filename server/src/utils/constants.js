/**
 * Application-wide named constants.
 * Single source of truth for config, enums, limits, and validation rules.
 *
 * @module constants
 */

/** Cache TTL values in seconds */
const CACHE_TTL_SECONDS = Object.freeze({
  OVERVIEW: 300,
  USER_ANALYTICS: 120,
  FUNNEL: 120,
  REVENUE: 300,
  DETAILED: 300,
});

/** Active-user detection window (ms) */
const ACTIVE_USER_THRESHOLD_MS = 5 * 60 * 1000;

/** Maximum analytics date range the API will accept */
const MAX_DATE_RANGE_DAYS = 365;

/** Default lookback windows (days) */
const DEFAULT_FUNNEL_RANGE_DAYS = 30;
const DEFAULT_USER_ANALYTICS_RANGE_DAYS = 7;

/** Revenue trend bounds */
const MAX_REVENUE_MONTHS = 24;
const DEFAULT_REVENUE_MONTHS = 5;

/** In-memory cache hard cap */
const MAX_CACHE_SIZE = 500;

/** Maximum allowed metadata JSON payload (bytes) */
const METADATA_MAX_SIZE_BYTES = 10 * 1024;

/** Default currency code */
const CURRENCY_DEFAULT = process.env.DEFAULT_CURRENCY || 'INR';

/** Axios / Express request timeout (ms) */
const API_TIMEOUT_MS = 10_000;

/** Rate-limit configuration */
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 200;
const RATE_LIMIT_MAX_EXPENSIVE = 30;

/**
 * Server-side whitelist for filter values.
 * Client dropdowns must match these exactly.
 * @type {Readonly<Record<string, ReadonlySet<string>>>}
 */
const ALLOWED_FILTER_VALUES = Object.freeze({
  country: new Set(['all', 'us', 'uk', 'ca', 'in']),
  city: new Set(['all', 'nyc', 'sf', 'la']),
  userType: new Set(['all', 'guest', 'registered']),
  authProvider: new Set(['all', 'email', 'google']),
});

/** Maximum rows returned by unbounded analytics queries */
const MAX_QUERY_ROWS = 1000;

/** Pagination defaults */
const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;

module.exports = {
  CACHE_TTL_SECONDS,
  ACTIVE_USER_THRESHOLD_MS,
  MAX_DATE_RANGE_DAYS,
  DEFAULT_FUNNEL_RANGE_DAYS,
  DEFAULT_USER_ANALYTICS_RANGE_DAYS,
  MAX_REVENUE_MONTHS,
  DEFAULT_REVENUE_MONTHS,
  MAX_CACHE_SIZE,
  METADATA_MAX_SIZE_BYTES,
  CURRENCY_DEFAULT,
  API_TIMEOUT_MS,
  RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_MAX_EXPENSIVE,
  ALLOWED_FILTER_VALUES,
  MAX_QUERY_ROWS,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
};
