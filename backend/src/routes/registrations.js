const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Participant routes
router.post('/', authMiddleware, registrationController.registerForEvent);
router.get('/my-passes', authMiddleware, registrationController.getMyPasses);

// Organizer / Check-in routes
router.get('/event/:eventId', authMiddleware, requireRole('ORGANIZER', 'ADMIN'), registrationController.getEventRegistrations);
router.post('/check-in', authMiddleware, requireRole('ORGANIZER', 'ADMIN'), registrationController.checkInByQRCode);
router.post('/offline-sync', authMiddleware, requireRole('ORGANIZER', 'ADMIN'), registrationController.offlineSyncCheckIns);

module.exports = router;
