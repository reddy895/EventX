/**
 * Validation Middleware — EventX
 * Centralized express-validator schemas for all major API inputs.
 */

const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware that reads validation result and returns 400 if any errors.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

const validateRegister = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name must be under 100 characters'),
  body('role')
    .optional()
    .isIn(['PARTICIPANT', 'JUDGE', 'ORGANIZER'])
    .withMessage('Role must be PARTICIPANT, JUDGE, or ORGANIZER (cannot self-assign ADMIN)'),
  handleValidationErrors,
];

const validateLogin = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

// ─── Events ───────────────────────────────────────────────────────────────────

const VALID_EVENT_STATUSES = ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'];

const validateCreateEvent = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Event name is required')
    .isLength({ max: 200 })
    .withMessage('Event name must be under 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 5000 })
    .withMessage('Description must be under 5000 characters'),
  body('startDate').isISO8601().withMessage('startDate must be a valid ISO date'),
  body('endDate')
    .isISO8601()
    .withMessage('endDate must be a valid ISO date')
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.startDate)) {
        throw new Error('endDate must be after startDate');
      }
      return true;
    }),
  body('venue')
    .trim()
    .notEmpty()
    .withMessage('Venue is required')
    .isLength({ max: 300 })
    .withMessage('Venue must be under 300 characters'),
  body('capacity')
    .isInt({ min: 1, max: 100000 })
    .withMessage('Capacity must be an integer between 1 and 100,000'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('status')
    .optional()
    .isIn(VALID_EVENT_STATUSES)
    .withMessage(`Status must be one of: ${VALID_EVENT_STATUSES.join(', ')}`),
  handleValidationErrors,
];

const validateUpdateEvent = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Event name must be 1–200 characters'),
  body('startDate').optional().isISO8601().withMessage('startDate must be a valid ISO date'),
  body('endDate').optional().isISO8601().withMessage('endDate must be a valid ISO date'),
  body('capacity')
    .optional()
    .isInt({ min: 1, max: 100000 })
    .withMessage('Capacity must be 1–100,000'),
  body('status')
    .optional()
    .isIn(VALID_EVENT_STATUSES)
    .withMessage(`Status must be one of: ${VALID_EVENT_STATUSES.join(', ')}`),
  handleValidationErrors,
];

// ─── Teams ────────────────────────────────────────────────────────────────────

const validateCreateTeam = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Team name is required')
    .isLength({ max: 100 })
    .withMessage('Team name must be under 100 characters'),
  body('eventId').trim().notEmpty().withMessage('Event ID is required'),
  body('maxMembers')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Max members must be 1–10'),
  body('openRoles').optional().isArray().withMessage('openRoles must be an array'),
  body('tags').optional().isArray().withMessage('tags must be an array'),
  handleValidationErrors,
];

// ─── Judging / Scores ─────────────────────────────────────────────────────────

const validateSubmitScore = [
  body('submissionId').trim().notEmpty().withMessage('submissionId is required'),
  body('criteria')
    .notEmpty()
    .withMessage('criteria is required')
    .isObject()
    .withMessage('criteria must be an object'),
  body('criteria.innovation')
    .isFloat({ min: 0, max: 20 })
    .withMessage('innovation score must be 0–20'),
  body('criteria.technicalComplexity')
    .isFloat({ min: 0, max: 20 })
    .withMessage('technicalComplexity score must be 0–20'),
  body('criteria.designUX')
    .isFloat({ min: 0, max: 20 })
    .withMessage('designUX score must be 0–20'),
  body('criteria.impactFeasibility')
    .isFloat({ min: 0, max: 20 })
    .withMessage('impactFeasibility score must be 0–20'),
  body('criteria.presentationDemo')
    .isFloat({ min: 0, max: 20 })
    .withMessage('presentationDemo score must be 0–20'),
  body('feedback').optional().isLength({ max: 2000 }).withMessage('Feedback max 2000 chars'),
  handleValidationErrors,
];

const validateCreateSubmission = [
  body('teamId').trim().notEmpty().withMessage('Team ID is required'),
  body('eventId').trim().notEmpty().withMessage('Event ID is required'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Project title is required')
    .isLength({ max: 200 })
    .withMessage('Title must be under 200 characters'),
  body('description')
    .optional()
    .isLength({ max: 5000 })
    .withMessage('Description max 5000 chars'),
  body('projectUrl').optional().isURL().withMessage('projectUrl must be a valid URL'),
  body('repositoryUrl').optional().isURL().withMessage('repositoryUrl must be a valid URL'),
  body('demoVideoUrl').optional().isURL().withMessage('demoVideoUrl must be a valid URL'),
  handleValidationErrors,
];

// ─── Announcements ────────────────────────────────────────────────────────────

const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const validateCreateAnnouncement = [
  body('eventId').trim().notEmpty().withMessage('Event ID is required'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 2000 })
    .withMessage('Message must be under 2000 characters'),
  body('title').optional().isLength({ max: 200 }).withMessage('Title max 200 chars'),
  body('priority')
    .optional()
    .isIn(VALID_PRIORITIES)
    .withMessage(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`),
  handleValidationErrors,
];

// ─── Pagination ───────────────────────────────────────────────────────────────

const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 200 })
    .withMessage('limit must be 1–200'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateCreateEvent,
  validateUpdateEvent,
  validateCreateTeam,
  validateSubmitScore,
  validateCreateSubmission,
  validateCreateAnnouncement,
  validatePagination,
};
