/**
 * Centralized Analytics Event Logger.
 * Handles event logging, session management, and audit trails.
 *
 * @module utils/analyticsLogger
 */

/**
 * @typedef {Object} EventParams
 * @property {number|null}  [user_id]
 * @property {string}       session_id
 * @property {boolean}      [is_guest=true]
 * @property {string}       event_type - Must be a member of VALID_EVENT_TYPES
 * @property {string|null}  [page_url]
 * @property {string|null}  [referrer_url]
 * @property {Object|null}  [metadata]
 * @property {string|null}  [ip_address]
 * @property {string|null}  [device_type]
 * @property {string|null}  [browser_name]
 * @property {string|null}  [geo_country]
 * @property {string|null}  [geo_city]
 * @property {number|null}  [order_id]
 * @property {number|null}  [amount]
 * @property {string}       [currency='INR']
 */

/**
 * @typedef {Object} SessionParams
 * @property {string}      session_id
 * @property {number|null} [user_id]
 * @property {boolean}     [is_guest=true]
 * @property {'email'|'google'|'guest'} [auth_method='guest']
 * @property {string|null} [ip_address]
 * @property {string|null} [geo_country]
 * @property {string|null} [geo_city]
 */

/**
 * @typedef {Object} AuditParams
 * @property {number}       user_id
 * @property {string}       action_type - Must be a member of VALID_ACTION_TYPES
 * @property {number|null}  [performed_by]
 * @property {string|null}  [ip_address]
 * @property {Object|null}  [old_value]
 * @property {Object|null}  [new_value]
 */

const prisma = require('../prisma');
const logger = require('./logger');
const { METADATA_MAX_SIZE_BYTES, CURRENCY_DEFAULT } = require('./constants');

// ─── Whitelists ──────────────────────────────────────────────────────────────

const VALID_EVENT_TYPES = new Set([
  'login_success', 'login_failed', 'logout',
  'register_email', 'register_google',
  'password_changed', 'password_reset_request', 'password_reset_success',
  'session_start', 'session_end', 'page_view',
  'add_to_cart', 'remove_from_cart', 'checkout_started',
  'payment_initiated', 'payment_success', 'payment_failed',
  'certification_view', 'practice_test_start', 'final_test_start',
  'review_submitted', 'site_error',
]);

const VALID_ACTION_TYPES = new Set([
  'password_changed', 'profile_updated', 'email_changed',
  'role_changed', 'account_locked', 'account_unlocked',
]);

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Sanitize metadata: strip non-serializable values, enforce size cap.
 * @param {Object|null} metadata
 * @returns {Object|null}
 */
function sanitizeMetadata(metadata) {
  if (!metadata) return null;
  try {
    const serialized = JSON.stringify(metadata);
    if (serialized.length > METADATA_MAX_SIZE_BYTES) {
      logger.warn('analyticsLogger: metadata exceeds size limit', { size: serialized.length });
      return { _truncated: true, reason: 'payload_too_large' };
    }
    return JSON.parse(serialized);
  } catch {
    return null;
  }
}

/**
 * Validate and convert amount to a string for Decimal storage.
 * @param {*} amount
 * @returns {string|null}
 */
function sanitizeAmount(amount) {
  if (amount == null) return null;
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) {
    logger.warn('analyticsLogger: invalid amount value', { amount });
    return null;
  }
  return String(num);
}

/**
 * Retry with exponential back-off. Does not retry constraint errors.
 * @param {() => Promise<*>} fn
 * @param {number} [maxAttempts=3]
 * @returns {Promise<*>}
 */
async function withRetry(fn, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try { return await fn(); } catch (err) {
      lastError = err;
      if (err?.code === 'P2002' || err?.code === 'P2025') throw err;
      if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, 100 * 2 ** (attempt - 1)));
    }
  }
  throw lastError;
}

/** Resolve event_type to a valid enum value or fallback. */
function resolveEventType(type) {
  return VALID_EVENT_TYPES.has(type) ? type : 'site_error';
}

// ─── Build Prisma data objects (shared by logEvent + logEventWithSession) ────

/**
 * @param {EventParams} p - event params
 * @returns {import('@prisma/client').Prisma.user_activityCreateInput} Prisma create data
 */
function buildActivityData(p) {
  return {
    user_id: p.user_id || null,
    session_id: p.session_id,
    is_guest: p.is_guest ?? true,
    event_type: resolveEventType(p.event_type),
    page_url: p.page_url || null,
    referrer_url: p.referrer_url || null,
    metadata: sanitizeMetadata(p.metadata),
    ip_address: p.ip_address || null,
    device_type: p.device_type || null,
    browser_name: p.browser_name || null,
    geo_country: p.geo_country || null,
    geo_city: p.geo_city || null,
    order_id: p.order_id != null ? BigInt(p.order_id) : null,
    amount: sanitizeAmount(p.amount),
    currency: p.currency || CURRENCY_DEFAULT,
    event_time: new Date(),
  };
}

/**
 * @param {SessionParams} s - session params
 * @returns {import('@prisma/client').Prisma.user_sessionsUpsertArgs}
 */
function buildSessionUpsert(s) {
  const now = new Date();
  return {
    where: { session_id: s.session_id },
    update: {
      last_seen_at: now,
      ...(s.user_id && { user_id: s.user_id, is_guest: false, auth_method: s.auth_method !== 'guest' ? s.auth_method : undefined }),
    },
    create: {
      session_id: s.session_id,
      user_id: s.user_id || null,
      is_guest: s.is_guest ?? true,
      auth_method: s.user_id ? (s.auth_method || 'guest') : 'guest',
      login_time: now,
      last_seen_at: now,
      ip_address: s.ip_address || null,
      geo_country: s.geo_country || null,
      geo_city: s.geo_city || null,
    },
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

/** @param {EventParams} params @returns {Promise<Object|null>} */
async function logEvent(params) {
  if (!params.session_id) { logger.warn('analyticsLogger.logEvent: session_id required'); return null; }
  try {
    return await withRetry(() => prisma.user_activity.create({ data: buildActivityData(params) }));
  } catch (error) {
    logger.error('analyticsLogger.logEvent failed', { event_type: params.event_type, error: error.message });
    return null;
  }
}

/** @param {SessionParams} params @returns {Promise<Object|null>} */
async function createOrUpdateSession(params) {
  if (!params.session_id) { logger.warn('analyticsLogger.createOrUpdateSession: session_id required'); return null; }
  try {
    return await withRetry(() => prisma.user_sessions.upsert(buildSessionUpsert(params)));
  } catch (error) {
    logger.error('analyticsLogger.createOrUpdateSession failed', { session_id: params.session_id, error: error.message });
    return null;
  }
}

/** @param {string} session_id @returns {Promise<Object|null>} */
async function endSession(session_id) {
  try {
    const now = new Date();
    return await prisma.user_sessions.update({ where: { session_id }, data: { logout_time: now, last_seen_at: now } });
  } catch (error) {
    logger.error('analyticsLogger.endSession failed', { session_id, error: error.message });
    return null;
  }
}

/** @param {AuditParams} params @returns {Promise<Object|null>} */
async function logAuditEvent({ user_id, action_type, performed_by = null, ip_address = null, old_value = null, new_value = null }) {
  if (!user_id) { logger.warn('analyticsLogger.logAuditEvent: user_id required'); return null; }
  if (!VALID_ACTION_TYPES.has(action_type)) { logger.warn(`analyticsLogger.logAuditEvent: invalid action_type "${action_type}"`); return null; }
  try {
    return await withRetry(() => prisma.user_audit_log.create({
      data: { user_id, action_type, performed_by: performed_by || null, ip_address, old_value: sanitizeMetadata(old_value), new_value: sanitizeMetadata(new_value) },
    }));
  } catch (error) {
    logger.error('analyticsLogger.logAuditEvent failed', { user_id, action_type, error: error.message });
    return null;
  }
}

/** Atomically log event + upsert session in a single transaction.
 * @param {EventParams} eventParams
 * @param {SessionParams} sessionParams
 * @returns {Promise<{activity: Object|null, session: Object|null}>}
 */
async function logEventWithSession(eventParams, sessionParams) {
  try {
    const [activity, session] = await prisma.$transaction([
      prisma.user_activity.create({ data: buildActivityData(eventParams) }),
      prisma.user_sessions.upsert(buildSessionUpsert(sessionParams)),
    ]);
    return { activity, session };
  } catch (error) {
    logger.error('analyticsLogger.logEventWithSession failed', { error: error.message });
    return { activity: null, session: null };
  }
}

module.exports = { logEvent, createOrUpdateSession, endSession, logAuditEvent, logEventWithSession };
