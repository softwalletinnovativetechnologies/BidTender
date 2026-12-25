const mongoose = require('mongoose');

const complianceRequirementSchema = new mongoose.Schema({
  requirementText: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: [
      'Minimum Annual Turnover',
      'Required Years of Experience',
      'Similar Project Experience',
      'Certifications and Licenses',
      'Technical Qualifications',
      'Financial Requirements',
      'Mandatory Supporting Documents',
      'General Eligibility'
    ],
    default: 'General Eligibility'
  },
  status: {
    type: String,
    enum: ['COMPLIANT', 'NON_COMPLIANT', 'NEEDS_REVIEW', 'MISSING_DOCUMENT'],
    default: 'NEEDS_REVIEW'
  },
  explanation: {
    type: String,
    default: ''
  },
  matchedEvidence: {
    title: { type: String, default: '' },
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', default: null },
    documentName: { type: String, default: '' },
    qualificationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Qualification', default: null },
    detail: { type: String, default: '' }
  },
  isManuallyVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  recommendation: {
    type: String,
    default: ''
  }
});

const tenderComplianceMatrixSchema = new mongoose.Schema({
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
  analyzedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  totalRequirements: {
    type: Number,
    default: 0
  },
  compliantCount: {
    type: Number,
    default: 0
  },
  nonCompliantCount: {
    type: Number,
    default: 0
  },
  needsReviewCount: {
    type: Number,
    default: 0
  },
  missingDocumentCount: {
    type: Number,
    default: 0
  },
  overallCompliancePercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  requirements: [complianceRequirementSchema],
  summaryNarrative: {
    type: String,
    default: ''
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

tenderComplianceMatrixSchema.index({ organization: 1, tender: 1 });

module.exports = mongoose.model('TenderComplianceMatrix', tenderComplianceMatrixSchema);
