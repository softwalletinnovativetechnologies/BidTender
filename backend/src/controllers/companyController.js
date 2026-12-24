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
// @desc    Update qualification
// @route    PUT /api/v1/company/qualifications/:id
// @access   Private (Owner/Admin/Manager)
exports.updateQualification = async (req, res, next) => {
  try {
    const qualification = await Qualification.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!qualification) {
      return res.status(404).json({ success: false, message: 'Qualification not found' });
    }

    const updated = await Qualification.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPDATE',
      module: 'qualifications',
      targetId: updated._id,
      details: `Qualification updated: ${updated.title}`
    });

    res.status(200).json({
      success: true,
      message: 'Qualification updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete qualification
// @route    DELETE /api/v1/company/qualifications/:id
// @access   Private (Owner/Admin)
exports.deleteQualification = async (req, res, next) => {
  try {
    const qualification = await Qualification.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!qualification) {
      return res.status(404).json({ success: false, message: 'Qualification not found' });
    }

    qualification.isDeleted = true;
    await qualification.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'DELETE',
      module: 'qualifications',
      targetId: qualification._id,
      details: `Qualification deleted: ${qualification.title}`
    });

    res.status(200).json({
      success: true,
      message: 'Qualification deleted successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
// @desc    Download / Get single document details
// @route    GET /api/v1/company/documents/:id
// @access   Private
exports.getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    }).populate('uploadedBy', 'name email');

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or access denied' });
    }

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'DOWNLOAD',
      module: 'document_repository',
      targetId: document._id,
      details: `Document accessed/downloaded: ${document.name}`
    });

    res.status(200).json({
      success: true,
      message: 'Document retrieved successfully',
      data: document
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete company document
// @route    DELETE /api/v1/company/documents/:id
// @access   Private (Owner/Admin/Manager)
exports.deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or access denied' });
    }

    document.isDeleted = true;
    await document.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'DELETE',
      module: 'document_repository',
      targetId: document._id,
      details: `Document deleted: ${document.name}`
    });

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Update qualification
// @route    PUT /api/v1/company/qualifications/:id
// @access   Private (Owner/Admin/Manager)
exports.updateQualification = async (req, res, next) => {
  try {
    const qualification = await Qualification.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!qualification) {
      return res.status(404).json({ success: false, message: 'Qualification not found' });
    }

    const updated = await Qualification.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPDATE',
      module: 'qualifications',
      targetId: updated._id,
      details: `Qualification updated: ${updated.title}`
    });

    res.status(200).json({
      success: true,
      message: 'Qualification updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete qualification
// @route    DELETE /api/v1/company/qualifications/:id
// @access   Private (Owner/Admin)
exports.deleteQualification = async (req, res, next) => {
  try {
    const qualification = await Qualification.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!qualification) {
      return res.status(404).json({ success: false, message: 'Qualification not found' });
    }

    qualification.isDeleted = true;
    await qualification.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'DELETE',
      module: 'qualifications',
      targetId: qualification._id,
      details: `Qualification deleted: ${qualification.title}`
    });

    res.status(200).json({
      success: true,
      message: 'Qualification deleted successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
// @desc    Download / Get single document details
// @route    GET /api/v1/company/documents/:id
// @access   Private
exports.getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    }).populate('uploadedBy', 'name email');

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or access denied' });
    }

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'DOWNLOAD',
      module: 'document_repository',
      targetId: document._id,
      details: `Document accessed/downloaded: ${document.name}`
    });

    res.status(200).json({
      success: true,
      message: 'Document retrieved successfully',
      data: document
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete company document
// @route    DELETE /api/v1/company/documents/:id
// @access   Private (Owner/Admin/Manager)
exports.deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or access denied' });
    }

    document.isDeleted = true;
    await document.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'DELETE',
      module: 'document_repository',
      targetId: document._id,
      details: `Document deleted: ${document.name}`
    });

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};


// @desc    List company documents with filtering, search, category & expiry status
// @route    GET /api/v1/company/documents
// @access   Private
exports.listDocuments = async (req, res, next) => {
  try {
    const { category, search, status } = req.query;
    let query = { organization: req.organization._id, isDeleted: false };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    if (status === 'expired') {
      query.expiryDate = { $lt: now };
    } else if (status === 'expiring_soon') {
      query.expiryDate = { $gte: now, $lte: thirtyDaysFromNow };
    } else if (status === 'valid') {
      query.$or = [
        { expiryDate: { $gt: thirtyDaysFromNow } },
        { expiryDate: { $exists: false } },
        { expiryDate: null }
      ];
    }

    const documents = await Document.find(query).populate('uploadedBy', 'name email').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Documents listed successfully',
      data: documents
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload company document with version management & validation
// @route    POST /api/v1/company/documents
// @access   Private
exports.uploadDocument = async (req, res, next) => {
  try {
    const { 
      name, description, fileUrl, fileType, fileSize, category, customCategory, 
      documentNumber, issueDate, expiryDate, verificationStatus, tags, previousDocumentId 
    } = req.body;

    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
    if (fileType && !allowedTypes.includes(fileType)) {
      return res.status(400).json({ success: false, message: 'Invalid file type. Allowed formats: PDF, DOC, DOCX, JPG, PNG' });
    }

    const maxSize = 10 * 1024 * 1024;
    if (fileSize && fileSize > maxSize) {
      return res.status(400).json({ success: false, message: 'File size exceeds maximum limit of 10MB' });
    }

    let version = 1;
    if (previousDocumentId) {
      const prevDoc = await Document.findOne({ _id: previousDocumentId, organization: req.organization._id, isDeleted: false });
      if (prevDoc) {
        version = (prevDoc.version || 1) + 1;
      }
    }

    const document = await Document.create({
      organization: req.organization._id,
      uploadedBy: req.user._id,
      name,
      description,
      fileUrl: fileUrl || 'https://storage.bidtender.io/docs/sample_document.pdf',
      fileType: fileType || 'application/pdf',
      fileSize: fileSize || 102400,
      category: category || 'other',
      customCategory: customCategory || '',
      documentNumber: documentNumber || '',
      issueDate: issueDate ? new Date(issueDate) : undefined,
      version,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      verificationStatus: verificationStatus || 'verified',
      tags: tags || []
    });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPLOAD',
      module: 'document',
      targetId: document._id,
      details: `Document uploaded: ${document.name} (v${document.version}, category: ${document.category})`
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
