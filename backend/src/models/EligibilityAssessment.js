const mongoose = require('mongoose');

const eligibilityAssessmentSchema = new mongoose.Schema({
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
  overallScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  recommendation: {
    type: String,
    enum: ['bid', 'no_bid', 'conditional_bid'],
    required: true
  },
  criteriaEvaluations: [{
    criterion: String,
    status: { type: String, enum: ['pass', 'fail', 'warning', 'unknown'] },
    notes: String,
    score: Number
  }],
  aiAnalysisSummary: {
    type: String,
    default: ''
  },
  detailedAnalysis: {
    recommendation: String,
    suitabilityScore: Number,
    matchedRequirements: [String],
    missingQualifications: [String],
    missingDocuments: [String],
    potentialRisks: [{ category: String, severity: String, description: String, reason: String }],
    reasons: [String],
    suggestedActions: [String]
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('EligibilityAssessment', eligibilityAssessmentSchema);

