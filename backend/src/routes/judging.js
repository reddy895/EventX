const express = require('express');
const router = express.Router();
const judgingController = require('../controllers/judgingController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { validateSubmitScore, validateCreateSubmission } = require('../middleware/validationMiddleware');

// ─── Submissions ──────────────────────────────────────────────────────────────
router.post('/submissions', authMiddleware, validateCreateSubmission, judgingController.createSubmission);
router.get('/event/:eventId/submissions', authMiddleware, judgingController.getSubmissionsByEvent);

// ─── Scoring (Judges, Organizers, Admins only) ────────────────────────────────
router.post(
  '/score',
  authMiddleware,
  requireRole('JUDGE', 'ADMIN', 'ORGANIZER'),
  validateSubmitScore,
  judgingController.submitScore
);

// ─── Leaderboard — requires authentication (event data is not fully public) ───
router.get('/event/:eventId/leaderboard', authMiddleware, judgingController.getLeaderboard);

module.exports = router;
