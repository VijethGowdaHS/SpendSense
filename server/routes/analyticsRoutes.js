const express = require('express');
const {
  getOverview,
  getMonthlyAnalytics,
  getCategoryAnalytics,
  getAnomalies,
} = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/overview', getOverview);
router.get('/monthly', getMonthlyAnalytics);
router.get('/categories', getCategoryAnalytics);
router.get('/anomalies', getAnomalies);

module.exports = router;
