const CompanyProfile = require('../models/CompanyProfile');
const Qualification = require('../models/Qualification');
const Document = require('../models/Document');
const { logAudit } = require('../utils/auditLogger');

// @desc    Get company profile
// @route    GET /api/v1/company/profile
// @access   Private
exports.getCompanyProfile = async (req, res, next) => {
  try {
    let profile = await CompanyProfile.findOne({ organization: req.organization._id });
    if (!profile) {
      profile = await CompanyProfile.create({
        organization: req.organization._id,
        legalName: req.organization.name,
        registrationNumber: 'REG-' + Math.floor(Math.random() * 1000000),
        contactEmail: req.user.email
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company profile fetched successfully',
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update company profile
// @route    PUT /api/v1/company/profile
// @access   Private (Owner/Admin)
exports.updateCompanyProfile = async (req, res, next) => {
  try {
    let profile = await CompanyProfile.findOne({ organization: req.organization._id });
    if (!profile) {
      profile = await CompanyProfile.create({
        organization: req.organization._id,
        legalName: req.organization.name,
        registrationNumber: 'REG-' + Math.floor(Math.random() * 1000000),
        contactEmail: req.user.email
      });
    }

    const updated = await CompanyProfile.findByIdAndUpdate(profile._id, req.body, { new: true, runValidators: true });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPDATE',
      module: 'settings',
      targetId: updated._id,
      details: 'Company profile updated'
    });

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List qualifications
// @route    GET /api/v1/company/qualifications
// @access   Private
exports.listQualifications = async (req, res, next) => {
  try {
    const qualifications = await Qualification.find({ organization: req.organization._id, isDeleted: false });

    res.status(200).json({
      success: true,
      message: 'Qualifications listed successfully',
      data: qualifications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create qualification
// @route    POST /api/v1/company/qualifications
// @access   Private
exports.createQualification = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOne({ organization: req.organization._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const qualification = await Qualification.create({
      ...req.body,
      organization: req.organization._id,
      companyProfile: profile._id
    });

    res.status(201).json({
      success: true,
      message: 'Qualification created successfully',
      data: qualification
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List company documents
// @route    GET /api/v1/company/documents
// @access   Private
exports.listDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ organization: req.organization._id, isDeleted: false });

    res.status(200).json({
      success: true,
      message: 'Documents listed successfully',
      data: documents
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload company document
// @route    POST /api/v1/company/documents
// @access   Private
exports.uploadDocument = async (req, res, next) => {
  try {
    const document = await Document.create({
      ...req.body,
      organization: req.organization._id,
      uploadedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (error) {
    next(error);
  }
};
