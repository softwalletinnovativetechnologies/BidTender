const mongoose = require('mongoose');

const contributingFactorSchema = new mongoose.Schema({
  factor: {
    type: String,
    required: true,
    trim: true
  },
  impact: {
    type: String,
    enum: ['positive', 'negative', 'neutral'],
    default: 'positive'
  },
  weight: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    default: ''
  }
});

const winProbabilityPredictionSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  tender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender',
    required: true,
    index: true
  },
  evaluatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  overallProbability: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  classification: {
    type: String,
    enum: ['High Probability', 'Medium Probability', 'Low Probability'],
    required: true
  },
  confidenceLevel: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  confidenceScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 75
  },
  positiveFactors: [contributingFactorSchema],
  negativeFactors: [contributingFactorSchema],
  recommendations: [{
    type: String,
    trim: true
  }],
  factorBreakdown: {
    companyExperienceScore: { type: Number, default: 0 },
    technicalEligibilityScore: { type: Number, default: 0 },
    financialCapacityScore: { type: Number, default: 0 },
    biddingHistoryScore: { type: Number, default: 0 },
    documentCompletenessScore: { type: Number, default: 0 },
    bidPreparationScore: { type: Number, default: 0 },
    competitionFactorScore: { type: Number, default: 0 }
  },
  actualOutcome: {
    status: {
      type: String,
      enum: ['pending', 'won', 'lost', 'withdrawn'],
      default: 'pending'
    },
    recordedAt: { type: Date },
    notes: { type: String, default: '' }
  },
  isRecalculation: {
    type: Boolean,
    default: false
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

winProbabilityPredictionSchema.index({ organization: 1, tender: 1 });
winProbabilityPredictionSchema.index({ organization: 1, createdAt: -1 });

module.exports = mongoose.model('WinProbabilityPrediction', winProbabilityPredictionSchema);
