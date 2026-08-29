const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', eventController.getEvents);
router.get('/:id', eventController.getEventById);

router.post('/', authMiddleware, requireRole('ORGANIZER', 'ADMIN'), eventController.createEvent);
router.put('/:id', authMiddleware, requireRole('ORGANIZER', 'ADMIN'), eventController.updateEvent);
router.delete('/:id', authMiddleware, requireRole('ADMIN'), eventController.deleteEvent);

module.exports = router;
