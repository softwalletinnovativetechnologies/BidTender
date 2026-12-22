const express = require('express');
const router = express.Router();
const { getAnalyticsSummary } = require('../controllers/analyticsController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.get('/summary', getAnalyticsSummary);

module.exports = router;
