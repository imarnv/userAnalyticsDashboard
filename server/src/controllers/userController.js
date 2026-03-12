const { getUserProfile, getDemoUserProfile } = require('../services/userService');
const logger = require('../utils/logger');

/**
 * GET /api/v1/users/me?id=
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function getUser(req, res, next) {
  try {
    const requestedId = req.query.id ? Number(req.query.id) : null;

    if (req.query.id && (!Number.isInteger(requestedId) || requestedId <= 0)) {
      return res.status(400).json({ success: false, error: 'Invalid user ID' });
    }

    const user = await getUserProfile(req.user, requestedId);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/users/demo
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function getDemoUser(req, res, next) {
  try {
    const user = getDemoUserProfile();
    res.json({ success: true, data: user });
  } catch (error) {
    logger.error('getDemoUser failed', { error: error.message });
    next(error);
  }
}

module.exports = { getUser, getDemoUser };
