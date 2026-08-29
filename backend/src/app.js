const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const { initSocket } = require('./services/socketService');
const logger = require('./utils/logger');

// ─── Validate critical environment variables on startup ───────────────────────
if (!process.env.JWT_SECRET) {
  logger.error('STARTUP_CONFIG_ERROR', { message: 'JWT_SECRET environment variable is required' });
  process.exit(1);
}

const app = express();
const httpServer = createServer(app);

// Allowed origins: support multiple comma-separated values for staging + prod
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

// ─── WebSocket setup ──────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

initSocket(io);

// ─── Security headers ─────────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'same-site' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", ...allowedOrigins],
        frameSrc: ["'none'"],
      },
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (no origin) in development
      if (!origin && process.env.NODE_ENV !== 'production') return callback(null, true);
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: Origin '${origin}' not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// ─── Rate limiters ────────────────────────────────────────────────────────────

// General API limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: process.env.NODE_ENV === 'production' ? 200 : 2000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

// Strict limiter for auth endpoints (brute-force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: process.env.NODE_ENV === 'production' ? 20 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please wait 15 minutes.' },
  skipSuccessfulRequests: true, // Only count failed attempts toward the limit
});

// Strict limiter for check-in and score submission (prevent replay/spam)
const sensitiveLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 min
  max: process.env.NODE_ENV === 'production' ? 60 : 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Rate limit exceeded for sensitive operation.' },
});

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/registrations/check-in', sensitiveLimiter);
app.use('/api/registrations/offline-sync', sensitiveLimiter);
app.use('/api/judging/score', sensitiveLimiter);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'EventX Platform API',
    uptime: Math.round(process.uptime()),
    version: process.env.npm_package_version || '1.0.0',
  });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/registrations', require('./routes/registrations'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/announcements', require('./routes/announcements'));
app.use('/api/judging', require('./routes/judging'));
app.use('/api/analytics', require('./routes/analytics'));

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: `API route ${req.originalUrl} not found` });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  const status = err.status || 500;
  logger.error('UNHANDLED_SERVER_ERROR', {
    status,
    path: req.originalUrl,
    method: req.method,
    // Never log stack in production response
  });

  res.status(status).json({
    message:
      status >= 500
        ? 'An internal server error occurred. Please try again.'
        : err.message || 'Request failed',
    ...(process.env.NODE_ENV === 'development' && { detail: err.message }),
  });
});

// ─── Server startup ───────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'test') {
  httpServer.listen(PORT, () => {
    logger.info('SERVER_STARTED', { port: PORT, env: process.env.NODE_ENV });
    console.log(`🚀 EventX Backend running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket server initialized`);
    console.log(`🔒 CORS allowed origins: ${allowedOrigins.join(', ')}`);
  });
}

module.exports = { app, httpServer, io };
