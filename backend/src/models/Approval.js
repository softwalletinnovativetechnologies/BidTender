const mongoose = require('mongoose');

const approvalSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  bidApplication: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BidApplication',
    required: true,
    index: true
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  approver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  comments: {
    type: String,
    default: ''
  },
  stageName: {
    type: String,
    default: 'Executive Review'
  },
  decidedAt: {
    type: Date
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

approvalSchema.index({ organization: 1, approver: 1, status: 1 });

module.exports = mongoose.model('Approval', approvalSchema);
