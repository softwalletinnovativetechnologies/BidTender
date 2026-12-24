const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add document name'],
    trim: true
  },
  documentNumber: {
    type: String,
    trim: true,
    default: ''
  },
  description: {
    type: String,
    trim: true
  },
  fileUrl: {
    type: String,
    required: [true, 'Please add file URL']
  },
  fileType: {
    type: String,
    required: true,
    enum: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png']
  },
  fileSize: {
    type: Number,
    required: true,
    max: [10 * 1024 * 1024, 'File size cannot exceed 10MB']
  },
  category: {
    type: String,
    default: 'other'
  },
  customCategory: {
    type: String,
    trim: true,
    default: ''
  },
  issueDate: {
    type: Date
  },
  version: {
    type: Number,
    default: 1
  },
  expiryDate: {
    type: Date
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'verified'
  },
  tags: [{
    type: String
  }],
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

documentSchema.index({ organization: 1, category: 1 });
documentSchema.index({ organization: 1, expiryDate: 1 });

module.exports = mongoose.model('Document', documentSchema);
