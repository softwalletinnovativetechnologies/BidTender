const express = require('express');
const router = express.Router();
const { getAnalyticsSummary, exportAnalyticsCsv } = require('../controllers/analyticsController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.get('/summary', getAnalyticsSummary);
router.get('/export-csv', exportAnalyticsCsv);

module.exports = router;
