/**
 * Analytics Model — Database queries for all analytics endpoints.
 * Each function selects only required columns and uses exclusive end dates.
 *
 * @module models/analyticsModel
 */

/**
 * @typedef {Object} OverviewData
 * @property {number} visitors_today
 * @property {number} logged_in_users_today
 * @property {number} active_users_now
 * @property {number} revenue_today
 * @property {number} orders_today
 * @property {number} refunds_today
 * @property {Array<{action: string, user: string, time: Date}>} recent_activity
 * @property {Array<{user: string, field: string, time: Date}>} recent_profile_updates
 * @property {number} password_changes_today
 * @property {number} profile_updates_today
 */

/**
 * @typedef {Object} FunnelStep
 * @property {string} step
 * @property {number} count
 * @property {number|null} dropOff
 */

/**
 * @typedef {Object} FunnelResult
 * @property {FunnelStep[]} funnel
 * @property {number} overall_conversion
 * @property {{start: string, end: string}} period
 */

/**
 * @typedef {Object} DailyStat
 * @property {string} date - ISO date (YYYY-MM-DD)
 * @property {number} logins
 * @property {number} registrations
 * @property {number} password_changes
 */

/**
 * @typedef {Object} UserAnalyticsResult
 * @property {DailyStat[]} daily_stats
 * @property {{guest: number, registered: number, total: number}} guest_vs_registered
 * @property {{start: string, end: string}} period
 */

/**
 * @typedef {Object} AnalyticsFilters
 * @property {string} [country]
 * @property {string} [city]
 * @property {string} [userType]
 * @property {string} [authProvider]
 */

const prisma = require('../prisma');
const {
  ACTIVE_USER_THRESHOLD_MS,
  DEFAULT_FUNNEL_RANGE_DAYS,
  DEFAULT_USER_ANALYTICS_RANGE_DAYS,
  DEFAULT_REVENUE_MONTHS,
  MAX_QUERY_ROWS,
} = require('../utils/constants');
const {
  getDateRange, toSafeNumber, getTodayRange, calculateDropOff,
} = require('./analyticsHelpers');

// ─── Overview ────────────────────────────────────────────────────────────────

/**
 * Fetch dashboard overview data (today's metrics).
 * Runs all independent queries in parallel via Promise.all.
 * @returns {Promise<OverviewData>}
 */
async function getOverviewData() {
  const { today, tomorrow } = getTodayRange();
  const fiveMinutesAgo = new Date(Date.now() - ACTIVE_USER_THRESHOLD_MS);
  const dateFilter = { gte: today, lt: tomorrow };

  const [
    visitorsToday, loggedInUsersToday, activeUsersNow,
    revenueResult, ordersToday, refundsToday,
    recentActivityRaw, recentProfileUpdatesRaw,
    passwordChangesToday, profileUpdatesToday,
  ] = await Promise.all([
    prisma.user_sessions.count({ where: { login_time: dateFilter } }),
    prisma.user_sessions.count({ where: { login_time: dateFilter, is_guest: false } }),
    prisma.user_sessions.count({ where: { logout_time: null, last_seen_at: { gte: fiveMinutesAgo } } }),
    prisma.user_activity.aggregate({
      where: { event_type: 'payment_success', event_time: dateFilter, amount: { not: null } },
      _sum: { amount: true },
    }),
    prisma.user_activity.count({ where: { event_type: 'payment_success', event_time: dateFilter } }),
    prisma.user_activity.count({ where: { event_type: 'payment_failed', event_time: dateFilter } }),
    prisma.user_activity.findMany({
      take: 5,
      orderBy: { event_time: 'desc' },
      select: { event_type: true, event_time: true, is_guest: true, users: { select: { email: true } } },
    }),
    prisma.user_audit_log.findMany({
      take: 5,
      where: { action_type: 'profile_updated' },
      orderBy: { created_at: 'desc' },
      select: { created_at: true, users: { select: { email: true } } },
    }),
    prisma.user_audit_log.count({ where: { action_type: 'password_changed', created_at: dateFilter } }),
    prisma.user_audit_log.count({ where: { action_type: 'profile_updated', created_at: dateFilter } }),
  ]);

  const revenueToday = toSafeNumber(revenueResult._sum.amount);

  return {
    visitors_today: visitorsToday,
    logged_in_users_today: loggedInUsersToday,
    active_users_now: activeUsersNow,
    revenue_today: revenueToday,
    orders_today: ordersToday,
    refunds_today: refundsToday,
    recent_activity: recentActivityRaw.map((a) => ({
      action: a.event_type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      user: a.users?.email || (a.is_guest ? 'Guest User' : 'Unknown User'),
      time: a.event_time,
    })),
    recent_profile_updates: recentProfileUpdatesRaw.map((u) => ({
      user: u.users?.email || 'Unknown User',
      field: 'Profile Information',
      time: u.created_at,
    })),
    password_changes_today: passwordChangesToday,
    profile_updates_today: profileUpdatesToday,
  };
}

// ─── Funnel ──────────────────────────────────────────────────────────────────

/**
 * Fetch conversion funnel step counts.
 * All 5 independent counts run in parallel.
 * @param {string} [startDate] - ISO-8601 date
 * @param {string} [endDate]   - ISO-8601 date
 * @returns {Promise<FunnelResult>}
 */
async function getFunnelData(startDate, endDate) {
  const { start, end } = getDateRange(startDate, endDate, DEFAULT_FUNNEL_RANGE_DAYS);
  const dateFilter = { gte: start, lt: end };

  const [visitors, registered, addedToCart, checkoutStarted, paymentSuccess] = await Promise.all([
    prisma.user_sessions.count({ where: { login_time: dateFilter } }),
    prisma.user_sessions.count({ where: { login_time: dateFilter, is_guest: false } }),
    prisma.user_activity.count({ where: { event_type: 'add_to_cart', event_time: dateFilter } }),
    prisma.user_activity.count({ where: { event_type: 'checkout_started', event_time: dateFilter } }),
    prisma.user_activity.count({ where: { event_type: 'payment_success', event_time: dateFilter } }),
  ]);

  const overallConversion = visitors > 0
    ? parseFloat(((paymentSuccess / visitors) * 100).toFixed(2))
    : 0;

  return {
    funnel: [
      { step: 'Visitors', count: visitors, dropOff: 0 },
      { step: 'Registered Users', count: registered, dropOff: calculateDropOff(registered, visitors) },
      { step: 'Added to Cart', count: addedToCart, dropOff: calculateDropOff(addedToCart, registered) },
      { step: 'Checkout Started', count: checkoutStarted, dropOff: calculateDropOff(checkoutStarted, addedToCart) },
      { step: 'Payment Success', count: paymentSuccess, dropOff: calculateDropOff(paymentSuccess, checkoutStarted) },
    ],
    overall_conversion: overallConversion,
    period: { start: start.toISOString(), end: end.toISOString() },
  };
}

// ─── User Analytics ──────────────────────────────────────────────────────────

/**
 * Build Prisma where clauses from validated filter params.
 * @param {Date} start @param {Date} nextDay
 * @param {AnalyticsFilters} filters
 * @returns {import('@prisma/client').Prisma.user_activityWhereInput}
 */
function buildActivityWhere(start, nextDay, filters) {
  const where = { event_time: { gte: start, lt: nextDay } };
  if (filters.country && filters.country !== 'all') where.geo_country = filters.country;
  if (filters.city && filters.city !== 'all') where.geo_city = filters.city;
  if (filters.userType && filters.userType !== 'all') where.is_guest = filters.userType === 'guest';
  return where;
}

/**
 * Fetch daily stats (logins, registrations, password changes).
 * @param {string} [startDate] - ISO-8601 date
 * @param {string} [endDate]   - ISO-8601 date
 * @param {AnalyticsFilters} [filters]
 * @returns {Promise<UserAnalyticsResult>}
 */
async function getUserAnalyticsData(startDate, endDate, filters = {}) {
  const { start, end } = getDateRange(startDate, endDate, DEFAULT_USER_ANALYTICS_RANGE_DAYS);
  const nextDay = new Date(end);
  nextDay.setDate(nextDay.getDate() + 1);
  nextDay.setHours(0, 0, 0, 0);

  const where = buildActivityWhere(start, nextDay, filters);

  const regTypes = ['register_email', 'register_google'];
  const filteredRegTypes = (filters.authProvider && filters.authProvider !== 'all')
    ? regTypes.filter((t) => t.includes(filters.authProvider.toLowerCase()))
    : regTypes;

  const [logins, registrations, passwordChanges, guestCount, registeredCount] = await Promise.all([
    prisma.user_activity.findMany({
      where: { ...where, event_type: 'login_success' },
      select: { event_time: true },
      take: MAX_QUERY_ROWS,
      orderBy: { event_time: 'asc' },
    }),
    prisma.user_activity.findMany({
      where: { ...where, event_type: { in: filteredRegTypes } },
      select: { event_time: true },
      take: MAX_QUERY_ROWS,
      orderBy: { event_time: 'asc' },
    }),
    prisma.user_audit_log.findMany({
      where: { action_type: 'password_changed', created_at: { gte: start, lt: nextDay } },
      select: { created_at: true },
      take: MAX_QUERY_ROWS,
      orderBy: { created_at: 'asc' },
    }),
    prisma.user_activity.count({ where: { ...where, is_guest: true } }),
    prisma.user_activity.count({ where: { ...where, is_guest: false } }),
  ]);

  const dateMap = new Map();
  const ensure = (d) => dateMap.has(d) || dateMap.set(d, { date: d, logins: 0, registrations: 0, password_changes: 0 });

  for (const r of logins) { const d = r.event_time.toISOString().split('T')[0]; ensure(d); dateMap.get(d).logins++; }
  for (const r of registrations) { const d = r.event_time.toISOString().split('T')[0]; ensure(d); dateMap.get(d).registrations++; }
  for (const r of passwordChanges) { const d = r.created_at.toISOString().split('T')[0]; ensure(d); dateMap.get(d).password_changes++; }

  return {
    daily_stats: Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
    guest_vs_registered: { guest: guestCount, registered: registeredCount, total: guestCount + registeredCount },
    period: { start: start.toISOString(), end: end.toISOString() },
  };
}

// ─── Revenue Trend ───────────────────────────────────────────────────────────

/**
 * Fetch monthly revenue for the last N months using aggregation.
 * Month arithmetic handled via Date.setMonth (safe across year boundaries).
 * @param {number} [months]
 * @returns {Promise<Array<{month: string, revenue: number}>>}
 */
async function getRevenueTrendData(months = DEFAULT_REVENUE_MONTHS) {
  const now = new Date();
  const monthsArray = [];

  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    d.setMonth(d.getMonth() - i);
    monthsArray.push({
      month: d.toLocaleString('en-US', { month: 'short' }),
      start: new Date(d.getFullYear(), d.getMonth(), 1),
      end: new Date(d.getFullYear(), d.getMonth() + 1, 1),
    });
  }
  monthsArray.reverse();

  const results = await Promise.all(
    monthsArray.map(async ({ month, start, end }) => {
      const agg = await prisma.user_activity.aggregate({
        where: { event_type: 'payment_success', event_time: { gte: start, lt: end }, amount: { not: null } },
        _sum: { amount: true },
      });
      return { month, revenue: toSafeNumber(agg._sum.amount) };
    }),
  );
  return results;
}

// ─── Detailed ────────────────────────────────────────────────────────────────

/**
 * Fetch signup method breakdown + review count.
 * @returns {Promise<{signup_methods: Array<{name: string, value: number, color: string}>, top_certifications: Array<never>, reviews_submitted: number}>}
 */
async function getDetailedAnalyticsData() {
  const { today, tomorrow } = getTodayRange();
  const dateFilter = { gte: today, lt: tomorrow };

  const [registrationCounts, reviewCount] = await Promise.all([
    prisma.user_activity.groupBy({
      by: ['event_type'],
      where: { event_type: { in: ['register_email', 'register_google'] }, event_time: dateFilter },
      _count: { event_type: true },
    }),
    prisma.user_activity.count({ where: { event_type: 'review_submitted', event_time: dateFilter } }),
  ]);

  return {
    signup_methods: registrationCounts.map((item) => ({
      name: item.event_type === 'register_email' ? 'Email' : 'Google',
      value: item._count.event_type,
      color: item.event_type === 'register_email' ? '#3b82f6' : '#10b981',
    })),
    top_certifications: [],
    reviews_submitted: reviewCount,
  };
}

module.exports = {
  getOverviewData,
  getFunnelData,
  getUserAnalyticsData,
  getRevenueTrendData,
  getDetailedAnalyticsData,
};