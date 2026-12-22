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
  fileUrl: {
    type: String,
    required: [true, 'Please add file URL']
  },
  fileType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    enum: ['company_profile', 'legal', 'financial', 'technical', 'proposal', 'compliance', 'other'],
    default: 'other'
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

module.exports = mongoose.model('Document', documentSchema);
