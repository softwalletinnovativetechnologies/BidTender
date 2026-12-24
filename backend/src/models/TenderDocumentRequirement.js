const mongoose = require('mongoose');

const tenderDocumentRequirementSchema = new mongoose.Schema({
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
  documentName: {
    type: String,
    required: [true, 'Please provide document requirement name'],
    trim: true
  },
  category: {
    type: String,
    enum: ['legal', 'financial', 'technical', 'compliance', 'other'],
    default: 'compliance'
  },
  isMandatory: {
    type: Boolean,
    default: true
  },
  instructions: {
    type: String,
    default: ''
  },
  validityRequirementDays: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

tenderDocumentRequirementSchema.index({ organization: 1, tender: 1 });

module.exports = mongoose.model('TenderDocumentRequirement', tenderDocumentRequirementSchema);
