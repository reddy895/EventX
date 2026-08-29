const jwt = require('jsonwebtoken');
const prisma = require('../utils/prismaClient');
const logger = require('../utils/logger');

/**
 * Authentication middleware.
 * Validates Bearer JWT token, loads user from database.
 * Attaches req.user with minimal necessary fields.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication token required' });
    }

    const token = authHeader.split(' ')[1];

    // JWT_SECRET is guaranteed to exist by app.js startup check
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      logger.security.tokenInvalid(jwtErr.message);
      return res.status(401).json({ message: 'Invalid or expired authentication token' });
    }

    // Always verify user still exists in DB — never trust token alone
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      logger.security.tokenInvalid('User no longer exists');
      return res.status(401).json({ message: 'User account not found or has been removed' });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error('AUTH_MIDDLEWARE_ERROR', { message: error.message });
    return res.status(401).json({ message: 'Authentication failed' });
  }
};

module.exports = authMiddleware;
