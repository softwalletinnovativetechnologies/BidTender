const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    unique: true,
    index: true
  },
  legalName: {
    type: String,
    required: [true, 'Please add legal company name'],
    trim: true
  },
  tradingName: {
    type: String,
    trim: true
  },
  registrationNumber: {
    type: String,
    required: [true, 'Please add registration/tax number'],
    trim: true
  },
  taxId: {
    type: String,
    trim: true
  },
  foundedYear: {
    type: Number,
    min: [1800, 'Founded year must be valid'],
    max: [new Date().getFullYear(), 'Founded year cannot be in the future']
  },
  employeeCount: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '500+'],
    default: '11-50'
  },
  annualRevenue: {
    type: String,
    default: ''
  },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    country: { type: String, default: '' }
  },
  contactEmail: {
    type: String,
    required: [true, 'Please add contact email'],
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
      'Please add a valid contact email'
    ]
  },
  contactPhone: {
    type: String,
    default: ''
  },
  website: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  industries: [{
    type: String
  }],
  certifications: [{
    name: String,
    issuer: String,
    validUntil: Date,
    certificateNo: String
  }],
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);
