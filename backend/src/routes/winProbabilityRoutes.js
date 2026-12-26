const express = require('express');
const router = express.Router();
const {
  generateWinProbabilityPrediction,
  getWinProbabilityPrediction,
  getWinProbabilityHistory,
  getWinProbabilityInsights
} = require('../controllers/winProbabilityController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.post('/tenders/:id/win-probability', generateWinProbabilityPrediction);
router.get('/tenders/:id/win-probability', getWinProbabilityPrediction);
router.get('/tenders/:id/win-probability/history', getWinProbabilityHistory);
router.get('/tenders/:id/win-probability/insights', getWinProbabilityInsights);

module.exports = router;
