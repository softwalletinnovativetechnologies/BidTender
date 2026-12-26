const Tender = require('../models/Tender');
const WinProbabilityPrediction = require('../models/WinProbabilityPrediction');
const { calculateWinProbability } = require('../services/aiWinProbabilityService');
const { logAudit } = require('../utils/auditLogger');

// @desc    Generate or recalculate win probability prediction for a tender
// @route   POST /api/v1/tenders/:id/win-probability
// @access  Private
exports.generateWinProbabilityPrediction = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const predictionData = await calculateWinProbability(tender, req.organization._id);
    predictionData.evaluatedBy = req.user._id;

    // Check if previous prediction exists to mark recalculation
    const existing = await WinProbabilityPrediction.findOne({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (existing) {
      predictionData.isRecalculation = true;
    }

    const prediction = await WinProbabilityPrediction.create(predictionData);

    await logAudit({
      organization: req.organization._id,
      user: req.user._id,
      action: existing ? 'RECALCULATE_WIN_PROBABILITY' : 'GENERATE_WIN_PROBABILITY',
      module: 'Tender Win Probability',
      details: `Generated win probability prediction for tender: ${tender.title} (${prediction.overallProbability}%)`,
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      data: prediction
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get latest win probability prediction for a tender
// @route   GET /api/v1/tenders/:id/win-probability
// @access  Private
exports.getWinProbabilityPrediction = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    let prediction = await WinProbabilityPrediction.findOne({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    }).sort({ createdAt: -1 });

    if (!prediction) {
      // Auto-generate if none exists
      const predictionData = await calculateWinProbability(tender, req.organization._id);
      predictionData.evaluatedBy = req.user._id;
      prediction = await WinProbabilityPrediction.create(predictionData);
    }

    res.status(200).json({
      success: true,
      data: prediction
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prediction history for a tender
// @route   GET /api/v1/tenders/:id/win-probability/history
// @access  Private
exports.getWinProbabilityHistory = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const history = await WinProbabilityPrediction.find({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    })
      .populate('evaluatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prediction insights and recommendations for a tender
// @route   GET /api/v1/tenders/:id/win-probability/insights
// @access  Private
exports.getWinProbabilityInsights = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const prediction = await WinProbabilityPrediction.findOne({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    }).sort({ createdAt: -1 });

    if (!prediction) {
      return res.status(404).json({ success: false, message: 'No win probability prediction found for this tender' });
    }

    res.status(200).json({
      success: true,
      data: {
        overallProbability: prediction.overallProbability,
        classification: prediction.classification,
        confidenceLevel: prediction.confidenceLevel,
        confidenceScore: prediction.confidenceScore,
        positiveFactors: prediction.positiveFactors,
        negativeFactors: prediction.negativeFactors,
        recommendations: prediction.recommendations,
        factorBreakdown: prediction.factorBreakdown,
        lastPredictionDate: prediction.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};
