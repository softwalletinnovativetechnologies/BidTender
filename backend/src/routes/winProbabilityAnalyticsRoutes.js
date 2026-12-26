const express = require('express');
const router = express.Router();
const WinProbabilityPrediction = require('../models/WinProbabilityPrediction');
const Tender = require('../models/Tender');
const { protect, requireOrganization } = require('../middleware/auth');

// @desc    Get win probability analytics summary for organization
// @route   GET /api/v1/win-probability/analytics
// @access  Private
router.get('/win-probability/analytics', protect, requireOrganization, async (req, res, next) => {
  try {
    const orgId = req.organization._id;

    const predictions = await WinProbabilityPrediction.find({
      organization: orgId,
      isDeleted: false
    }).sort({ createdAt: -1 });

    // Map latest prediction per tender
    const latestMap = new Map();
    predictions.forEach(p => {
      const tenderIdStr = String(p.tender);
      if (!latestMap.has(tenderIdStr)) {
        latestMap.set(tenderIdStr, p);
      }
    });

    const latestPredictions = Array.from(latestMap.values());
    const totalPredictions = latestPredictions.length;

    let totalProbabilitySum = 0;
    let highCount = 0;
    let mediumCount = 0;
    let lowCount = 0;

    latestPredictions.forEach(p => {
      totalProbabilitySum += p.overallProbability;
      if (p.classification === 'High Probability') highCount++;
      else if (p.classification === 'Medium Probability') mediumCount++;
      else lowCount++;
    });

    const averagePredictedProbability = totalPredictions > 0 ? Math.round(totalProbabilitySum / totalPredictions) : 0;

    // Actual outcomes vs predictions (tenders marked won/lost)
    const tenders = await Tender.find({ organization: orgId, isDeleted: false });
    const tenderStatusMap = new Map();
    tenders.forEach(t => tenderStatusMap.set(String(t._id), t.status));

    let outcomeMatchCount = 0;
    let correctPredictions = 0;
    const outcomeComparison = [];

    latestPredictions.forEach(p => {
      const status = tenderStatusMap.get(String(p.tender));
      if (status === 'Won' || status === 'Lost') {
        outcomeMatchCount++;
        const predictedOutcome = p.overallProbability >= 50 ? 'Won' : 'Lost';
        const isCorrect = predictedOutcome === status;
        if (isCorrect) correctPredictions++;
        outcomeComparison.push({
          tenderId: p.tender,
          predictedProbability: p.overallProbability,
          classification: p.classification,
          actualStatus: status,
          isCorrect
        });
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalEvaluatedTenders: totalPredictions,
        averagePredictedProbability,
        highProbabilityCount: highCount,
        mediumProbabilityCount: mediumCount,
        lowProbabilityCount: lowCount,
        outcomeComparisonSummary: {
          evaluatedOutcomesCount: outcomeMatchCount,
          correctPredictionsCount: correctPredictions,
          accuracyRate: outcomeMatchCount > 0 ? Math.round((correctPredictions / outcomeMatchCount) * 100) : 0
        },
        outcomeComparison,
        recentPredictions: latestPredictions.slice(0, 5)
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
