const mongoose = require('mongoose');

const bidTeamSchema = new mongoose.Schema({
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
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roleInBid: {
    type: String,
    enum: ['bid_manager', 'technical_writer', 'pricing_analyst', 'reviewer', 'contributor'],
    default: 'contributor'
  },
  assignedSections: [{
    type: String
  }],
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

bidTeamSchema.index({ bidApplication: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('BidTeam', bidTeamSchema);
