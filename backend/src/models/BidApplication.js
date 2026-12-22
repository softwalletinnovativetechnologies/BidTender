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
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Please add bid title'],
    trim: true
  },
  status: {
    type: String,
    enum: ['draft', 'in_progress', 'review', 'approved', 'submitted', 'won', 'lost'],
    default: 'draft'
  },
  bidAmount: {
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  leadUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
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
