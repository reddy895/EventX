const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/event/:eventId', analyticsController.getEventAnalytics);
router.get('/event/:eventId/export-csv', analyticsController.exportEventDataCSV);

module.exports = router;
