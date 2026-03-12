const express = require('express');
const { query } = require('express-validator');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { requireAuth } = require('../middleware/auth');
const {
  RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_MAX_EXPENSIVE,
  ALLOWED_FILTER_VALUES,
} = require('../utils/constants');

// ─── Rate limiters ──────────────────────────────────────────────────────────

const standardLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});

const expensiveLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX_EXPENSIVE,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many range queries, please try again later.' },
});

// ─── Shared validators ───────────────────────────────────────────────────────

const dateRangeValidators = [
  query('startDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('startDate must be a valid ISO-8601 date'),
  query('endDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('endDate must be a valid ISO-8601 date'),
];

const filterValidators = [
  query('country')
    .optional({ values: 'falsy' })
    .isIn([...ALLOWED_FILTER_VALUES.country])
    .withMessage('Invalid country filter'),
  query('city')
    .optional({ values: 'falsy' })
    .isIn([...ALLOWED_FILTER_VALUES.city])
    .withMessage('Invalid city filter'),
  query('userType')
    .optional({ values: 'falsy' })
    .isIn([...ALLOWED_FILTER_VALUES.userType])
    .withMessage('Invalid userType filter'),
  query('authProvider')
    .optional({ values: 'falsy' })
    .isIn([...ALLOWED_FILTER_VALUES.authProvider])
    .withMessage('Invalid authProvider filter'),
];

const monthsValidator = [
  query('months')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 24 })
    .withMessage('months must be an integer between 1 and 24'),
];

// ─── Routes ──────────────────────────────────────────────────────────────────

router.get('/overview', requireAuth, standardLimiter, analyticsController.getOverview);

router.get('/revenue-trend', requireAuth, standardLimiter, monthsValidator, analyticsController.getRevenueTrend);

router.get('/funnel', requireAuth, expensiveLimiter, dateRangeValidators, analyticsController.getFunnel);

router.get('/users', requireAuth, expensiveLimiter, [...dateRangeValidators, ...filterValidators], analyticsController.getUserAnalytics);

router.get('/detailed', requireAuth, standardLimiter, analyticsController.getDetailedAnalytics);

module.exports = router;
