const mongoose = require('mongoose');

const tenderDocumentSchema = new mongoose.Schema({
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
  name: {
    type: String,
    required: [true, 'Please add document name'],
    trim: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  documentType: {
    type: String,
    enum: ['rfp_document', 'amendment', 'pricing_template', 'specification', 'other'],
    default: 'rfp_document'
  },
  uploadedBy: {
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

tenderDocumentSchema.index({ tender: 1 });

module.exports = mongoose.model('TenderDocument', tenderDocumentSchema);
