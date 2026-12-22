const mongoose = require('mongoose');

const financialRecordSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  bidApplication: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BidApplication',
    index: true
  },
  recordType: {
    type: String,
    enum: ['budget_item', 'cost_estimate', 'expense', 'invoice', 'revenue'],
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add title'],
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Please add amount']
  },
  currency: {
    type: String,
    default: 'USD'
  },
  category: {
    type: String,
    default: 'General'
  },
  date: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

financialRecordSchema.index({ organization: 1, bidApplication: 1 });

module.exports = mongoose.model('FinancialRecord', financialRecordSchema);
