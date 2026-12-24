const mongoose = require('mongoose');

const bidApplicationSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  tender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add bid title'],
    trim: true
  },
  referenceNumber: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'in_progress', 'review', 'approved', 'submitted', 'won', 'lost', 'rejected', 'withdrawn'],
    default: 'draft'
  },
  bidAmount: {
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  financialQuotation: {
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  technicalProposal: {
    type: String,
    default: ''
  },
  financialProposal: {
    type: String,
    default: ''
  },
  remarks: {
    type: String,
    default: ''
  },
  documents: [{
    name: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, default: 'application/pdf' },
    fileSize: { type: Number, default: 0 },
    documentType: { type: String, default: 'supporting' }, // technical, financial, supporting, compliance
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  estimatedCost: { type: Number, default: 0 },
  emdAmount: { type: Number, default: 0 },
  securityDeposit: { type: Number, default: 0 },
  performanceGuarantee: { type: Number, default: 0 },
  processingFees: { type: Number, default: 0 },
  otherExpenses: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'waived'],
    default: 'pending'
  },
  leadUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTeam: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  completionPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  submissionDate: {
    type: Date
  },
  notes: {
    type: String,
    default: ''
  },
  internalRemarks: {
    type: String,
    default: ''
  },
  activityHistory: [{
    action: { type: String, required: true },
    previousStatus: { type: String },
    newStatus: { type: String },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    details: { type: String, default: '' },
    remarks: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

bidApplicationSchema.index({ organization: 1, status: 1 });
bidApplicationSchema.index({ tender: 1 });

module.exports = mongoose.model('BidApplication', bidApplicationSchema);


