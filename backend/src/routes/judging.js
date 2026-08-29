const express = require('express');
const router = express.Router();
const judgingController = require('../controllers/judgingController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Project Submissions
router.post('/submissions', authMiddleware, judgingController.createSubmission);
router.get('/event/:eventId/submissions', authMiddleware, judgingController.getSubmissionsByEvent);

// Scoring (Judges and Admin)
router.post('/score', authMiddleware, requireRole('JUDGE', 'ADMIN'), judgingController.submitScore);

// Live Public / Dashboard Leaderboard
router.get('/event/:eventId/leaderboard', judgingController.getLeaderboard);

module.exports = router;
