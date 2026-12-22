const mongoose = require('mongoose');

const qualificationSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  companyProfile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CompanyProfile',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add qualification title'],
    trim: true
  },
  category: {
    type: String,
    enum: ['certification', 'license', 'accreditation', 'award', 'past_performance', 'compliance'],
    required: true
  },
  issuer: {
    type: String,
    required: true
  },
  issueDate: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  credentialId: {
    type: String
  },
  documentUrl: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'pending_renewal'],
    default: 'active'
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

qualificationSchema.index({ organization: 1, category: 1 });

module.exports = mongoose.model('Qualification', qualificationSchema);
