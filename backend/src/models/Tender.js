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
    required: [true, 'Please add tender/rfp number'],
    trim: true
  },
  issuingAgency: {
    type: String,
    required: [true, 'Please add issuing agency/client'],
    trim: true
  },
  category: {
    type: String,
    default: 'General'
  },
  description: {
    type: String,
    required: [true, 'Please add description']
  },
  estimatedValue: {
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
  status: {
    type: String,
    enum: ['draft', 'discovered', 'evaluating', 'bidding', 'submitted', 'won', 'lost', 'archived'],
    default: 'discovered'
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
tenderSchema.index({ title: 'text', description: 'text', issuingAgency: 'text' });

module.exports = mongoose.model('Tender', tenderSchema);
