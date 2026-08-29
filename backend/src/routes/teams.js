const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const authMiddleware = require('../middleware/authMiddleware');

// Optional auth token extractor for matching percentage calculation
const optionalAuthMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authMiddleware(req, res, next);
  }
  next();
};

router.get('/event/:eventId', optionalAuthMiddleware, teamController.getTeamsByEvent);
router.get('/:id', teamController.getTeamById);

router.post('/', authMiddleware, teamController.createTeam);
router.post('/:id/join', authMiddleware, teamController.joinTeam);
router.post('/:id/leave', authMiddleware, teamController.leaveTeam);

module.exports = router;
