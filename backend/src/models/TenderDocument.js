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
    required: true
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
  extractedData: {
    textContent: { type: String, default: '' },
    summary: { type: String, default: '' },
    extractedAt: { type: Date }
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

tenderDocumentSchema.index({ organization: 1, tender: 1 });

module.exports = mongoose.model('TenderDocument', tenderDocumentSchema);
