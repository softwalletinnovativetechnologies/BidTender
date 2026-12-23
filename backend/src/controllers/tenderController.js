const Tender = require('../models/Tender');
const TenderDocument = require('../models/TenderDocument');
const { logAudit } = require('../utils/auditLogger');
const { extractTenderDetailsFromPDF } = require('../services/pdfProcessor');

// @desc    Create tender
// @route   POST /api/v1/tenders
// @access  Private
exports.createTender = async (req, res, next) => {
  try {
    const tender = await Tender.create({
      ...req.body,
      organization: req.organization._id,
      createdBy: req.user._id
    });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'CREATE',
      module: 'tender',
      targetId: tender._id,
      details: `Created tender ${tender.title} (${tender.tenderNumber})`
    });

    res.status(201).json({
      success: true,
      message: 'Tender created successfully',
      data: tender
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tender dashboard summary and stats
// @route   GET /api/v1/tenders/dashboard
// @access  Private
exports.getTenderDashboard = async (req, res, next) => {
  try {
    const orgId = req.organization._id;
    const now = new Date();

    const totalTenders = await Tender.countDocuments({ organization: orgId, isDeleted: false });

    const activeTenders = await Tender.countDocuments({
      organization: orgId,
      isDeleted: false,
      status: { $in: ['Published', 'Under Review', 'discovered', 'evaluating', 'bidding'] },
      submissionDeadline: { $gte: now }
    });

    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const upcomingDeadlines = await Tender.countDocuments({
      organization: orgId,
      isDeleted: false,
      submissionDeadline: { $gte: now, $lte: sevenDaysLater }
    });

    const expiredTenders = await Tender.countDocuments({
      organization: orgId,
      isDeleted: false,
      $or: [
        { status: 'Expired' },
        { submissionDeadline: { $lt: now }, status: { $nin: ['Won', 'Lost', 'Applied', 'submitted'] } }
      ]
    });

    const appliedTenders = await Tender.countDocuments({
      organization: orgId,
      isDeleted: false,
      status: { $in: ['Applied', 'submitted'] }
    });

    const wonTenders = await Tender.countDocuments({
      organization: orgId,
      isDeleted: false,
      status: 'Won'
    });

    const lostTenders = await Tender.countDocuments({
      organization: orgId,
      isDeleted: false,
      status: 'Lost'
    });

    const tendersByStatus = await Tender.aggregate([
      { $match: { organization: orgId, isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const recentTenders = await Tender.find({ organization: orgId, isDeleted: false })
      .sort('-createdAt')
      .limit(5);

    res.status(200).json({
      success: true,
      message: 'Tender dashboard analytics retrieved successfully',
      data: {
        summary: {
          total: totalTenders,
          active: activeTenders,
          upcomingDeadlines,
          expired: expiredTenders,
          applied: appliedTenders,
          won: wonTenders,
          lost: lostTenders
        },
        tendersByStatus,
        recentTenders
      }
    });
  } catch (error) {
    next(error);
  }
};


// @desc    List and search tenders with pagination, filtering & sorting
// @route   GET /api/v1/tenders
// @access  Private
exports.listTenders = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      issuingAgency,
      search,
      deadlineBefore,
      deadlineAfter,
      sort = '-publicationDate'
    } = req.query;

    const query = { organization: req.organization._id, isDeleted: false };

    if (status) query.status = status;
    if (category) query.category = category;
    if (issuingAgency) query.issuingAgency = new RegExp(issuingAgency, 'i');

    if (deadlineBefore || deadlineAfter) {
      query.submissionDeadline = {};
      if (deadlineBefore) query.submissionDeadline.$lte = new Date(deadlineBefore);
      if (deadlineAfter) query.submissionDeadline.$gte = new Date(deadlineAfter);
    }

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { tenderNumber: new RegExp(search, 'i') },
        { issuingAgency: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const tenders = await Tender.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    const total = await Tender.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Tenders retrieved successfully',
      data: tenders,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tender details
// @route   GET /api/v1/tenders/:id
// @access  Private
exports.getTenderById = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const documents = await TenderDocument.find({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    });

    res.status(200).json({
      success: true,
      message: 'Tender details fetched successfully',
      data: {
        ...tender.toObject(),
        documents
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update tender
// @route   PUT /api/v1/tenders/:id
// @access  Private
exports.updateTender = async (req, res, next) => {
  try {
    let tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    tender = await Tender.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPDATE',
      module: 'tender',
      targetId: tender._id,
      details: `Updated tender ${tender.title}`
    });

    res.status(200).json({
      success: true,
      message: 'Tender updated successfully',
      data: tender
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Delete/Archive tender (Soft delete)
// @route    DELETE /api/v1/tenders/:id
// @access   Private
exports.deleteTender = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    tender.isDeleted = true;
    tender.status = 'archived';
    await tender.save();

    res.status(200).json({
      success: true,
      message: 'Tender deleted/archived successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload tender document (PDF)
// @route   POST /api/v1/tenders/:id/documents
// @access  Private
exports.uploadTenderDocument = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const { name, fileUrl, fileType = 'application/pdf', fileSize = 102400, documentType = 'rfp_document' } = req.body;

    if (!name || !fileUrl) {
      return res.status(400).json({ success: false, message: 'Please provide document name and file URL' });
    }

    const doc = await TenderDocument.create({
      organization: req.organization._id,
      tender: tender._id,
      name,
      fileUrl,
      fileType,
      fileSize,
      documentType,
      uploadedBy: req.user._id
    });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'CREATE',
      module: 'document',
      targetId: doc._id,
      details: `Uploaded tender document ${name} for ${tender.title}`
    });

    res.status(201).json({
      success: true,
      message: 'Tender document uploaded successfully',
      data: doc
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tender documents list
// @route   GET /api/v1/tenders/:id/documents
// @access  Private
exports.listTenderDocuments = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const documents = await TenderDocument.find({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    }).populate('uploadedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Tender documents retrieved successfully',
      data: documents
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Extract PDF text and structured metadata from tender document
// @route   POST /api/v1/tenders/:id/documents/:docId/extract
// @access  Private
exports.extractPdfData = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const doc = await TenderDocument.findOne({
      _id: req.params.docId,
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Tender document not found' });
    }

    const extracted = await extractTenderDetailsFromPDF(null, doc.name);

    doc.extractedData = {
      textContent: extracted.rawText,
      summary: `Extracted ${extracted.eligibilityCriteria.length} criteria items`,
      extractedAt: new Date()
    };
    await doc.save();

    tender.extractedInfo = extracted;
    await tender.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'EXTRACT_PDF',
      module: 'tender',
      targetId: tender._id,
      details: `Extracted tender info from PDF document ${doc.name}`
    });

    res.status(200).json({
      success: true,
      message: 'PDF text extraction completed successfully',
      data: {
        document: doc,
        extractedInfo: tender.extractedInfo
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Review and confirm extracted tender information
// @route   PUT /api/v1/tenders/:id/confirm-extraction
// @access  Private
exports.confirmExtractedInfo = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const {
      title,
      tenderNumber,
      issuingAgency,
      estimatedValue,
      submissionDeadline,
      emd,
      tenderFee,
      eligibilityCriteria,
      requiredDocuments,
      technicalRequirements,
      financialRequirements,
      status
    } = req.body;

    if (title) tender.title = title;
    if (tenderNumber) tender.tenderNumber = tenderNumber;
    if (issuingAgency) tender.issuingAgency = issuingAgency;
    if (estimatedValue) tender.estimatedValue = { amount: estimatedValue, currency: 'USD' };
    if (submissionDeadline) tender.submissionDeadline = submissionDeadline;
    if (emd) tender.emd = { amount: emd, currency: 'USD' };
    if (tenderFee) tender.tenderFee = { amount: tenderFee, currency: 'USD' };
    if (eligibilityCriteria) tender.eligibilityCriteria = eligibilityCriteria;
    if (requiredDocuments) tender.requiredDocuments = requiredDocuments;
    if (technicalRequirements) tender.technicalRequirements = technicalRequirements;
    if (financialRequirements) tender.financialRequirements = financialRequirements;
    if (status) tender.status = status;

    tender.extractedInfoConfirmed = true;
    await tender.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'CONFIRM_EXTRACTION',
      module: 'tender',
      targetId: tender._id,
      details: `User confirmed extracted information for tender ${tender.title}`
    });

    res.status(200).json({
      success: true,
      message: 'Extracted tender information confirmed and applied successfully',
      data: tender
    });
  } catch (error) {
    next(error);
  }
};
