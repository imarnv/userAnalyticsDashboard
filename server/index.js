require('dotenv').config({ override: true });
const express = require('express');
const cors = require('cors');
const prisma = require('./src/prisma');
const logger = require('./src/utils/logger');
const cache = require('./src/utils/cache');
const { requireAuth } = require('./src/middleware/auth');

const app = express();
const port = process.env.PORT || 4001;

// ─── BigInt JSON serialization ───────────────────────────────────────────────
app.set('json replacer', (_key, value) =>
  typeof value === 'bigint' ? value.toString() : value,
);

// ─── CORS — whitelist-based, never origin:true ──────────────────────────────
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:3000'];

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '100kb' }));

// ─── Database connection check ───────────────────────────────────────────────
(async () => {
  try {
    await prisma.$connect();
    logger.info('Connected to database via Prisma');
  } catch (err) {
    logger.error('Prisma connection error', { error: err.message });
  }
})();

// ─── Health check (public) ───────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({ message: 'Analytics API Server', status: 'running', version: 'v1' });
});

// ─── Cache stats (authenticated) ─────────────────────────────────────────────
app.get('/api/v1/cache/stats', requireAuth, (_req, res) => {
  res.json({ success: true, data: cache.getCacheStats() });
});

// ─── API v1 routes ───────────────────────────────────────────────────────────
app.use('/api/v1/analytics', require('./src/routes/analyticsRoutes'));
app.use('/api/v1/user', require('./src/routes/userRoutes'));

// ─── Centralized error handler ───────────────────────────────────────────────
app.use((err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational === true;

  if (!isOperational) {
    logger.error('Unhandled error', {
      message: err.message,
      path: req.path,
      method: req.method,
    });
  }

  res.status(statusCode).json({
    success: false,
    error: isOperational ? err.message : 'Internal server error',
  });
});

// ─── Graceful shutdown ───────────────────────────────────────────────────────
process.on('SIGINT', async () => {
  logger.info('Shutting down Analytics server...');
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(port, () => {
  logger.info(`Analytics server running on port ${port}`);
});


