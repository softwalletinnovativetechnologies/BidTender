const Tender = require('../models/Tender');
const TenderDocument = require('../models/TenderDocument');
const TenderComplianceMatrix = require('../models/TenderComplianceMatrix');
const { logAudit } = require('../utils/auditLogger');
const { extractTenderDetailsFromPDF } = require('../services/pdfProcessor');
const { analyzeTenderCompliance } = require('../services/aiComplianceService');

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
// @desc    Delete / Remove tender document attachment
// @route   DELETE /api/v1/tenders/:id/documents/:docId
// @access  Private
exports.deleteTenderDocument = async (req, res, next) => {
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
      return res.status(404).json({ success: false, message: 'Tender document attachment not found' });
    }

    doc.isDeleted = true;
    await doc.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'DELETE',
      module: 'document',
      targetId: doc._id,
      details: `Removed tender document attachment ${doc.name} from tender ${tender.title}`
    });

    res.status(200).json({
      success: true,
      message: 'Tender document removed successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};


const { analyzeTenderDocument } = require('../services/aiAnalyzerService');

// @desc    Perform AI Tender Document Analysis
// @route   POST /api/v1/tenders/:id/ai-analyze
// @access  Private
exports.analyzeTenderWithAI = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found in organization' });
    }

    const TenderDocument = require('../models/TenderDocument');
    const docs = await TenderDocument.find({ tender: tender._id, organization: req.organization._id, isDeleted: false });
    
    if (!docs || docs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF or DOCX tender document before starting analysis.'
      });
    }

    // Auto-extract on the fly if fileUrl is present but extractedData is missing/empty
    if ((!docs[0].extractedData?.textContent || docs[0].extractedData.textContent.trim().length < 10) && docs[0].fileUrl) {
      console.log(`[BidPilot AI Analyzer] Auto-extracting content from document URL: ${docs[0].fileUrl}`);
      try {
        const extracted = await extractTenderDetailsFromPDF(docs[0].fileUrl, docs[0].name);
        docs[0].extractedData = {
          textContent: extracted.rawText,
          summary: `Extracted ${extracted.eligibilityCriteria.length} criteria items`,
          extractedAt: new Date()
        };
        await docs[0].save();
        tender.extractedInfo = extracted;
        await tender.save();
      } catch (extractErr) {
        console.warn(`[BidPilot AI Analyzer] Auto-extraction warning: ${extractErr.message}`);
      }
    }

    if (!docs[0].extractedData?.textContent || docs[0].extractedData.textContent.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient document content. Please upload a valid tender document.'
      });
    }

    const rawText = docs[0].extractedData.textContent;


    const analysisResult = await analyzeTenderDocument(rawText, {
      title: tender.title,
      tenderNumber: tender.tenderNumber,
      issuingAgency: tender.issuingAgency,
      estimatedValue: tender.estimatedValue,
      emd: tender.emd,
      submissionDeadline: tender.submissionDeadline
    });

    if (!analysisResult.success) {
      return res.status(400).json({
        success: false,
        message: analysisResult.error || 'Insufficient document content. Please upload a valid tender document.'
      });
    }

    // Save analysis against tender only after successful analysis
    tender.extractedInfo = {
      rawText: rawText,
      issuingAgency: analysisResult.analysis.department !== 'Not found in document' ? analysisResult.analysis.department : tender.issuingAgency,
      estimatedValue: analysisResult.analysis.estimatedValue || tender.estimatedValue?.amount || 0,
      submissionDeadline: analysisResult.analysis.submissionDeadline ? new Date(analysisResult.analysis.submissionDeadline) : tender.submissionDeadline,
      emd: analysisResult.analysis.emdAmount || tender.emd?.amount || 0,
      eligibilityCriteria: analysisResult.analysis.eligibilityCriteria || [],
      requiredDocuments: analysisResult.analysis.requiredDocuments || [],
      technicalRequirements: analysisResult.analysis.technicalRequirements || [],
      financialRequirements: analysisResult.analysis.financialRequirements || [],
      extractedAt: new Date()
    };
    
    tender.aiAnalysisPayload = analysisResult;
    await tender.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'AI_ANALYZE_TENDER',
      module: 'tender',
      targetId: tender._id,
      details: `Performed AI tender document analysis for ${tender.title}`
    });

    res.status(200).json({
      success: true,
      message: 'AI tender document analysis completed successfully',
      data: {
        tenderId: tender._id,
        analysis: analysisResult.analysis,
        providerUsed: analysisResult.providerUsed,
        updatedTender: tender,
        tender: tender
      }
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

    const extracted = await extractTenderDetailsFromPDF(doc.fileUrl, doc.name);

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

// @desc    Get tender document requirements and readiness comparison
// @route   GET /api/v1/tenders/:id/document-requirements
// @access  Private
exports.getTenderDocumentRequirements = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    let requirements = await TenderDocumentRequirement.find({
      tender: tender._id,
      organization: req.organization._id
    });

    if (requirements.length === 0) {
      const defaultDocs = [
        { name: 'Company Registration Certificate', category: 'legal', mandatory: true },
        { name: 'GST Certificate', category: 'compliance', mandatory: true },
        { name: 'PAN Card', category: 'legal', mandatory: true },
        { name: 'Audited Financial Statements', category: 'financial', mandatory: true },
        { name: 'Turnover Certificate', category: 'financial', mandatory: true },
        { name: 'Work Completion Certificates', category: 'technical', mandatory: false }
      ];
      const seeded = defaultDocs.map(d => ({
        organization: req.organization._id,
        tender: tender._id,
        documentName: d.name,
        category: d.category,
        isMandatory: d.mandatory,
        createdBy: req.user._id
      }));
      requirements = await TenderDocumentRequirement.insertMany(seeded);
    }

    const orgDocs = await Document.find({
      organization: req.organization._id,
      isDeleted: false
    });

    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    let availableCount = 0;
    let missingCount = 0;
    let expiredCount = 0;
    let expiringSoonCount = 0;
    let pendingVerificationCount = 0;
    let mandatoryCompleted = 0;
    let totalMandatory = 0;

    const matchedRequirements = requirements.map(reqDoc => {
      if (reqDoc.isMandatory) totalMandatory++;

      const foundDoc = orgDocs.find(od => 
        od.name.toLowerCase().includes(reqDoc.documentName.toLowerCase()) ||
        reqDoc.documentName.toLowerCase().includes(od.name.toLowerCase()) ||
        od.category.toLowerCase() === reqDoc.documentName.toLowerCase()
      );

      if (!foundDoc) {
        missingCount++;
        return { ...reqDoc.toObject(), status: 'missing', matchedDocument: null };
      }

      let isExpired = false;
      let isExpiringSoon = false;
      if (foundDoc.expiryDate) {
        const exp = new Date(foundDoc.expiryDate);
        if (exp < now) isExpired = true;
        else if (exp <= thirtyDays) isExpiringSoon = true;
      }

      if (isExpired) {
        expiredCount++;
        return { ...reqDoc.toObject(), status: 'expired', matchedDocument: foundDoc };
      }

      if (isExpiringSoon) expiringSoonCount++;
      if (foundDoc.verificationStatus === 'pending') pendingVerificationCount++;

      availableCount++;
      if (reqDoc.isMandatory) mandatoryCompleted++;

      return {
        ...reqDoc.toObject(),
        status: isExpiringSoon ? 'expiring_soon' : 'available',
        matchedDocument: foundDoc
      };
    });

    const totalReqs = requirements.length;
    const readinessPercentage = totalReqs > 0 ? Math.round((availableCount / totalReqs) * 100) : 100;

    res.status(200).json({
      success: true,
      data: {
        requirements: matchedRequirements,
        summary: {
          total: totalReqs,
          available: availableCount,
          missing: missingCount,
          expired: expiredCount,
          expiringSoon: expiringSoonCount,
          pendingVerification: pendingVerificationCount,
          mandatoryCompleted,
          totalMandatory,
          readinessPercentage
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add document requirement to tender
// @route   POST /api/v1/tenders/:id/document-requirements
// @access  Private
exports.addTenderDocumentRequirement = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const { documentName, category, isMandatory, instructions, validityRequirementDays } = req.body;

    const requirement = await TenderDocumentRequirement.create({
      organization: req.organization._id,
      tender: tender._id,
      documentName,
      category: category || 'compliance',
      isMandatory: isMandatory !== undefined ? isMandatory : true,
      instructions: instructions || '',
      validityRequirementDays: validityRequirementDays || 0,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Document requirement added successfully',
      data: requirement
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete document requirement from tender
// @route   DELETE /api/v1/tenders/:id/document-requirements/:reqId
// @access  Private
exports.deleteTenderDocumentRequirement = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const requirement = await TenderDocumentRequirement.findOne({
      _id: req.params.reqId,
      tender: tender._id,
      organization: req.organization._id
    });

    if (!requirement) {
      return res.status(404).json({ success: false, message: 'Document requirement not found' });
    }

    await requirement.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Document requirement deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Review and confirm extracted tender information
// @route   PUT /api/v1/tenders/:id/confirm-extraction
const { analyzeBidDecision } = require('../services/aiDecisionService');
const EligibilityAssessment = require('../models/EligibilityAssessment');

// @desc    Perform AI Bid/No-Bid Decision Analysis
// @route   POST /api/v1/tenders/:id/bid-decision
// @access  Private
exports.analyzeTenderBidDecision = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const assessmentData = await analyzeBidDecision(tender, req.organization._id);
    assessmentData.evaluatedBy = req.user._id;

    // Check if assessment already exists for this tender, update or create
    let assessment = await EligibilityAssessment.findOne({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (assessment) {
      assessment.overallScore = assessmentData.overallScore;
      assessment.recommendation = assessmentData.recommendation;
      assessment.criteriaEvaluations = assessmentData.criteriaEvaluations;
      assessment.aiAnalysisSummary = assessmentData.aiAnalysisSummary;
      assessment.evaluatedBy = req.user._id;
      assessment.detailedAnalysis = assessmentData.detailedAnalysis;
      await assessment.save();
    } else {
      assessment = await EligibilityAssessment.create(assessmentData);
    }

    // Also attach detailed payload to tender for quick retrieval
    tender.bidDecisionAssessment = assessment;
    await tender.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'BID_DECISION_ANALYZE',
      module: 'tender',
      targetId: tender._id,
      details: `Generated Bid/No-Bid Decision Analysis for tender ${tender.title}: ${assessment.recommendation.toUpperCase()} (${assessment.overallScore}/100)`
    });

    res.status(200).json({
      success: true,
      message: 'Bid/No-Bid Decision Analysis completed successfully',
      data: assessment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Bid/No-Bid Decision Analysis history / latest result for tender
// @route   GET /api/v1/tenders/:id/bid-decision
// @access  Private
exports.getTenderBidDecision = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const assessments = await EligibilityAssessment.find({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    }).sort('-createdAt').populate('evaluatedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Bid decision analysis retrieved successfully',
      data: assessments.length > 0 ? assessments[0] : null,
      history: assessments
    });
  } catch (error) {
    next(error);
  }
};



// @desc    Perform AI Tender Compliance & Eligibility Matrix Analysis
// @route   POST /api/v1/tenders/:id/compliance-analysis
// @access  Private
exports.analyzeTenderComplianceMatrix = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const matrixData = await analyzeTenderCompliance(tender, req.organization._id);
    matrixData.analyzedBy = req.user._id;

    // Check if matrix already exists, update or create preserving history or updating latest
    let matrix = await TenderComplianceMatrix.findOne({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (matrix) {
      matrix.totalRequirements = matrixData.totalRequirements;
      matrix.compliantCount = matrixData.compliantCount;
      matrix.nonCompliantCount = matrixData.nonCompliantCount;
      matrix.needsReviewCount = matrixData.needsReviewCount;
      matrix.missingDocumentCount = matrixData.missingDocumentCount;
      matrix.overallCompliancePercentage = matrixData.overallCompliancePercentage;
      matrix.requirements = matrixData.requirements;
      matrix.summaryNarrative = matrixData.summaryNarrative;
      matrix.analyzedBy = req.user._id;
      await matrix.save();
    } else {
      matrix = await TenderComplianceMatrix.create(matrixData);
    }

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'COMPLIANCE_ANALYSIS',
      module: 'tender',
      targetId: tender._id,
      details: `Generated Tender Compliance & Eligibility Matrix for tender ${tender.title}: ${matrix.overallCompliancePercentage}% compliant`
    });

    res.status(200).json({
      success: true,
      message: 'Tender compliance analysis completed successfully',
      data: matrix
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Tender Compliance & Eligibility Matrix results
// @route   GET /api/v1/tenders/:id/compliance-analysis
// @access  Private
exports.getTenderComplianceMatrix = async (req, res, next) => {
  try {
    const tender = await Tender.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    const matrix = await TenderComplianceMatrix.findOne({
      tender: tender._id,
      organization: req.organization._id,
      isDeleted: false
    }).populate('analyzedBy', 'name email').populate('requirements.verifiedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Tender compliance analysis retrieved successfully',
      data: matrix
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Manually update verification status of a requirement in compliance matrix
// @route   PUT /api/v1/tenders/:id/compliance-analysis/requirements/:reqId
// @access  Private (Owner/Admin/Manager)
exports.updateComplianceRequirementStatus = async (req, res, next) => {
  try {
    const { status, explanation } = req.body;
    if (!['COMPLIANT', 'NON_COMPLIANT', 'NEEDS_REVIEW', 'MISSING_DOCUMENT'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid compliance status' });
    }

    const matrix = await TenderComplianceMatrix.findOne({
      tender: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!matrix) {
      return res.status(404).json({ success: false, message: 'Compliance matrix not found for tender' });
    }

    const requirement = matrix.requirements.id(req.params.reqId);
    if (!requirement) {
      return res.status(404).json({ success: false, message: 'Requirement not found' });
    }

    requirement.status = status;
    if (explanation) requirement.explanation = explanation;
    requirement.isManuallyVerified = true;
    requirement.verifiedBy = req.user._id;
    requirement.verifiedAt = new Date();

    // Recalculate summary counts & percentage
    const total = matrix.requirements.length;
    const compliant = matrix.requirements.filter(r => r.status === 'COMPLIANT').length;
    const nonCompliant = matrix.requirements.filter(r => r.status === 'NON_COMPLIANT').length;
    const needsReview = matrix.requirements.filter(r => r.status === 'NEEDS_REVIEW').length;
    const missingDoc = matrix.requirements.filter(r => r.status === 'MISSING_DOCUMENT').length;

    matrix.totalRequirements = total;
    matrix.compliantCount = compliant;
    matrix.nonCompliantCount = nonCompliant;
    matrix.needsReviewCount = needsReview;
    matrix.missingDocumentCount = missingDoc;
    matrix.overallCompliancePercentage = total > 0 ? Math.round((compliant / total) * 100) : 0;

    await matrix.save();

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPDATE',
      module: 'tender',
      targetId: matrix._id,
      details: `Manually updated compliance requirement status to ${status} for "${requirement.requirementText.substring(0, 40)}..."`
    });

    res.status(200).json({
      success: true,
      message: 'Compliance requirement status updated successfully',
      data: matrix
    });
  } catch (error) {
    next(error);
  }
};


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
