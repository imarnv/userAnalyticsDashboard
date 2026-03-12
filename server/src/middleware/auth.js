const jwt = require('jsonwebtoken');
const prisma = require('../prisma');
const logger = require('../utils/logger');

/** @returns {string} JWT secret — crashes on startup if missing in production */
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production');
  }
  return secret || 'dev_only_insecure_key';
}

/**
 * Extract and validate Bearer token from Authorization header.
 * @param {import('express').Request} req
 * @returns {string|null}
 */
function extractToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

/**
 * Express middleware — requires valid JWT.
 * In development with DEV_AUTH_BYPASS=true and no token, auto-authenticates
 * as the first DB user (never uses a hardcoded mock).
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const requireAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      if (process.env.NODE_ENV === 'development' && process.env.DEV_AUTH_BYPASS === 'true') {
        const devUser = await prisma.users.findFirst({
          select: { user_id: true, first_name: true, last_name: true, email: true, auth_provider: true },
        });
        if (devUser) { req.user = devUser; return next(); }
      }
      return res.status(401).json({ success: false, error: 'Access token required' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const userId = Number(decoded.userId);

    if (!Number.isFinite(userId) || userId <= 0) {
      return res.status(401).json({ success: false, error: 'Invalid token payload' });
    }

    const user = await prisma.users.findUnique({
      where: { user_id: userId },
      select: { user_id: true, first_name: true, last_name: true, email: true, auth_provider: true },
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, error: 'Token expired' });
    }
    logger.error('Authentication error', { error: error.message });
    return res.status(500).json({ success: false, error: 'Authentication failed' });
  }
};

module.exports = { requireAuth };