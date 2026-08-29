const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/event/:eventId', announcementController.getAnnouncementsByEvent);
router.post('/', authMiddleware, requireRole('ORGANIZER', 'ADMIN'), announcementController.createAnnouncement);
router.delete('/:id', authMiddleware, requireRole('ORGANIZER', 'ADMIN'), announcementController.deleteAnnouncement);

module.exports = router;
