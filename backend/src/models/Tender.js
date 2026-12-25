const mongoose = require('mongoose');

const tenderSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Please add tender title'],
    trim: true
  },
  tenderNumber: {
    type: String,
    required: [true, 'Please add tender/reference number'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add tender description']
  },
  issuingAgency: {
    type: String,
    required: [true, 'Please add issuing authority/department'],
    trim: true
  },
  category: {
    type: String,
    default: 'General'
  },
  location: {
    type: String,
    default: ''
  },
  estimatedValue: {
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  emd: {
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  tenderFee: {
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  publicationDate: {
    type: Date,
    default: Date.now
  },
  submissionDeadline: {
    type: Date,
    required: [true, 'Please add submission deadline']
  },
  openingDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Draft', 'Published', 'Under Review', 'Applied', 'Won', 'Lost', 'Cancelled', 'Expired', 'discovered', 'evaluating', 'bidding', 'submitted', 'archived'],
    default: 'Draft'
  },
  eligibilityCriteria: [{
    type: String
  }],
  requiredDocuments: [{
    type: String
  }],
  technicalRequirements: [{
    type: String
  }],
  financialRequirements: [{
    type: String
  }],
  extractedInfo: {
    rawText: { type: String, default: '' },
    issuingAgency: { type: String, default: '' },
    estimatedValue: { type: Number, default: 0 },
    submissionDeadline: { type: Date },
    emd: { type: Number, default: 0 },
    tenderFee: { type: Number, default: 0 },
    eligibilityCriteria: [{ type: String }],
    requiredDocuments: [{ type: String }],
    technicalRequirements: [{ type: String }],
    financialRequirements: [{ type: String }],
    extractedAt: { type: Date }
  },
  aiAnalysisPayload: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  extractedInfoConfirmed: {
    type: Boolean,
    default: false
  },
  sourceUrl: {
    type: String,
    default: ''
  },
  matchScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  tags: [{
    type: String
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isArchived: {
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

tenderSchema.index({ organization: 1, status: 1 });
tenderSchema.index({ organization: 1, submissionDeadline: 1 });
tenderSchema.index({ organization: 1, category: 1 });
tenderSchema.index({ title: 'text', description: 'text', issuingAgency: 'text', tenderNumber: 'text' });

module.exports = mongoose.model('Tender', tenderSchema);
