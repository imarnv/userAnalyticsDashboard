const jwt = require('jsonwebtoken');
const prisma = require('../prisma'); // Issue #6 - use singleton Prisma client
const logger = require('../utils/logger');

const requireAuth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      // Development bypass: if no token is provided in development, use the first user or a mock
      if (process.env.NODE_ENV === 'development') {
        const mockUser = await prisma.users.findFirst() || {
          user_id: 1,
          first_name: 'Dev',
          last_name: 'Admin',
          email: 'admin@example.com',
          role: 'admin'
        };
        req.user = mockUser;
        return next();
      }
      return res.status(401).json({
        success: false,
        error: 'Access token required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret_key');

    // Get user from database using the user ID from the token
    const user = await prisma.users.findUnique({
      where: {
        user_id: Number(decoded.userId) // Ensure it's a number for Prisma
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found'
      });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired'
      });
    }

    // Issue #3 - log internally, never expose internals to client
    logger.error('Authentication error:', { error: error.message, stack: error.stack });
    res.status(500).json({
      success: false,
      error: 'Authentication failed',
      ...(process.env.NODE_ENV === 'development' && { debug: error.message }),
    });
  }
};

module.exports = { requireAuth };