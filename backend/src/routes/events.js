const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { validateCreateEvent, validateUpdateEvent, validatePagination } = require('../middleware/validationMiddleware');

// ─── Public list (paginated, searchable) ─────────────────────────────────────
router.get('/', validatePagination, eventController.getEvents);

// ─── Event detail: lightweight version (public) or full detail (auth required) ─
router.get('/:id', eventController.getEventById);

// ─── Organizer/Admin protected routes ────────────────────────────────────────
router.post(
  '/',
  authMiddleware,
  requireRole('ORGANIZER', 'ADMIN'),
  validateCreateEvent,
  eventController.createEvent
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('ORGANIZER', 'ADMIN'),
  validateUpdateEvent,
  eventController.updateEvent
);

router.delete('/:id', authMiddleware, requireRole('ADMIN'), eventController.deleteEvent);

module.exports = router;
