/**
 * Structured Logger — EventX
 * Provides consistent, structured logging for security-critical operations.
 * NEVER logs passwords, tokens, API keys, or session secrets.
 */

const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
};

const isDev = process.env.NODE_ENV !== 'production';

const formatEntry = (level, event, data = {}) => {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    env: process.env.NODE_ENV || 'development',
    ...data,
  });
};

const logger = {
  info: (event, data) => {
    if (isDev) console.log(formatEntry(LOG_LEVELS.INFO, event, data));
  },

  warn: (event, data) => {
    console.warn(formatEntry(LOG_LEVELS.WARN, event, data));
  },

  error: (event, data) => {
    console.error(formatEntry(LOG_LEVELS.ERROR, event, data));
  },

  // Security-specific audit events
  security: {
    loginFailure: (email, reason) => {
      console.warn(
        formatEntry(LOG_LEVELS.WARN, 'AUTH_LOGIN_FAILURE', {
          email: email ? email.split('@')[0] + '@***' : 'unknown', // mask domain
          reason,
        })
      );
    },

    loginSuccess: (userId, role) => {
      if (isDev)
        console.log(
          formatEntry(LOG_LEVELS.INFO, 'AUTH_LOGIN_SUCCESS', { userId, role })
        );
    },

    permissionDenied: (userId, role, resource, requiredPermission) => {
      console.warn(
        formatEntry(LOG_LEVELS.WARN, 'PERMISSION_DENIED', {
          userId,
          role,
          resource,
          requiredPermission,
        })
      );
    },

    tokenInvalid: (reason) => {
      if (isDev)
        console.warn(formatEntry(LOG_LEVELS.WARN, 'AUTH_TOKEN_INVALID', { reason }));
    },
  },

  // Operations audit events
  ops: {
    checkIn: (userId, attendeeId, eventId, status) => {
      console.log(
        formatEntry(LOG_LEVELS.INFO, 'CHECKIN', { userId, attendeeId, eventId, status })
      );
    },

    scoreSubmitted: (judgeId, submissionId, eventId, total) => {
      console.log(
        formatEntry(LOG_LEVELS.INFO, 'SCORE_SUBMITTED', {
          judgeId,
          submissionId,
          eventId,
          total,
        })
      );
    },

    eventCreated: (organizerId, eventId, eventName) => {
      console.log(
        formatEntry(LOG_LEVELS.INFO, 'EVENT_CREATED', { organizerId, eventId, eventName })
      );
    },

    broadcastSent: (senderId, eventId, priority) => {
      console.log(
        formatEntry(LOG_LEVELS.INFO, 'BROADCAST_SENT', { senderId, eventId, priority })
      );
    },

    aiRequest: (userId, eventId, success) => {
      if (isDev)
        console.log(
          formatEntry(LOG_LEVELS.INFO, 'AI_REQUEST', { userId, eventId, success })
        );
    },
  },
};

module.exports = logger;
