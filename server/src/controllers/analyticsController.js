const { validationResult } = require('express-validator');
const analyticsService = require('../services/analyticsService');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

/**
 * Analytics Controller — HTTP handling only.
 * Business logic lives in analyticsService.js.
 *
 * @module controllers/analyticsController
 */

/**
 * @typedef {import('../models/analyticsModel').OverviewData} OverviewData
 * @typedef {import('../models/analyticsModel').FunnelResult} FunnelResult
 * @typedef {import('../models/analyticsModel').UserAnalyticsResult} UserAnalyticsResult
 */

/**
 * Extract validated params or throw an AppError (400).
 * @param {import('express').Request} req
 * @throws {AppError}
 */
function checkValidation(req) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError(
      errors.array().map((e) => e.msg).join('; '),
      400,
    );
  }
}

/**
 * Shared error handler: logs only unexpected (5xx) errors at error level.
 * Validation/client errors are not logged (expected traffic).
 *
 * @param {Error} error
 * @param {import('express').Request} req
 * @param {string} context
 * @param {import('express').NextFunction} next
 */
function handleControllerError(error, req, context, next) {
  if (!error.isOperational) {
    logger.error(`${context} error`, {
      error: error.message,
      userId: req.user?.user_id,
      path: req.originalUrl,
    });
  }
  next(error);
}

/**
 * GET /api/v1/analytics/overview
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function getOverview(req, res, next) {
  try {
    const data = await analyticsService.getOverview();
    res.json({ success: true, data });
  } catch (error) {
    handleControllerError(error, req, 'Overview analytics', next);
  }
}

/**
 * GET /api/v1/analytics/funnel?startDate=&endDate=
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function getFunnel(req, res, next) {
  try {
    checkValidation(req);
    const { startDate, endDate } = req.query;
    const data = await analyticsService.getFunnel(startDate, endDate);
    res.json({ success: true, data });
  } catch (error) {
    handleControllerError(error, req, 'Funnel analytics', next);
  }
}

/**
 * GET /api/v1/analytics/users?startDate=&endDate=&country=&city=&userType=&authProvider=
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function getUserAnalytics(req, res, next) {
  try {
    checkValidation(req);
    const { startDate, endDate, country, city, userType, authProvider } = req.query;
    const data = await analyticsService.getUserAnalytics(startDate, endDate, {
      country, city, userType, authProvider,
    });
    res.json({ success: true, data });
  } catch (error) {
    handleControllerError(error, req, 'User analytics', next);
  }
}

/**
 * GET /api/v1/analytics/revenue-trend?months=5
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function getRevenueTrend(req, res, next) {
  try {
    checkValidation(req);
    const { months } = req.query;
    const data = await analyticsService.getRevenueTrend(months);
    res.json({ success: true, data });
  } catch (error) {
    handleControllerError(error, req, 'Revenue trend', next);
  }
}

/**
 * GET /api/v1/analytics/detailed
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function getDetailedAnalytics(req, res, next) {
  try {
    const data = await analyticsService.getDetailedAnalytics();
    res.json({ success: true, data });
  } catch (error) {
    handleControllerError(error, req, 'Detailed analytics', next);
  }
}

module.exports = {
  getOverview,
  getFunnel,
  getUserAnalytics,
  getRevenueTrend,
  getDetailedAnalytics,
};