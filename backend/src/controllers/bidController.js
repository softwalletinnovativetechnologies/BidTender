const BidApplication = require('../models/BidApplication');
const Tender = require('../models/Tender');
const FinancialRecord = require('../models/FinancialRecord');
const Approval = require('../models/Approval');
const { logAudit } = require('../utils/auditLogger');

// @desc    Create bid application
// @route    POST /api/v1/bids
// @access   Private
exports.createBid = async (req, res, next) => {
  try {
    const {
      tender,
      title,
      status,
      financialQuotation,
      estimatedCost,
      emdAmount,
      securityDeposit,
      performanceGuarantee,
      processingFees,
      otherExpenses,
      paymentStatus,
      assignedTeam,
      notes,
      internalRemarks
    } = req.body;

    const tenderDoc = await Tender.findOne({ _id: tender, organization: req.organization._id, isDeleted: false });
    if (!tenderDoc) {
      return res.status(404).json({ success: false, message: 'Tender not found in organization' });
    }

    // Check if a draft bid already exists for this tender and organization to support upsert/update
    let bidObj = await BidApplication.findOne({
      tender,
      organization: req.organization._id,
      status: 'draft',
      isDeleted: false
    });

    const bidAmountVal = financialQuotation?.amount || financialQuotation || 0;
    const bidAmountObj = { amount: typeof bidAmountVal === 'object' ? bidAmountVal.amount : bidAmountVal, currency: financialQuotation?.currency || 'USD' };

    if (bidObj) {
      bidObj.title = title || bidObj.title;
      bidObj.financialQuotation = bidAmountObj;
      bidObj.bidAmount = bidAmountObj;
      if (estimatedCost !== undefined) bidObj.estimatedCost = estimatedCost;
      if (emdAmount !== undefined) bidObj.emdAmount = emdAmount;
      if (securityDeposit !== undefined) bidObj.securityDeposit = securityDeposit;
      if (performanceGuarantee !== undefined) bidObj.performanceGuarantee = performanceGuarantee;
      if (processingFees !== undefined) bidObj.processingFees = processingFees;
      if (otherExpenses !== undefined) bidObj.otherExpenses = otherExpenses;
      if (paymentStatus !== undefined) bidObj.paymentStatus = paymentStatus;
      if (assignedTeam !== undefined) bidObj.assignedTeam = assignedTeam;
      if (notes !== undefined) bidObj.notes = notes;
      if (internalRemarks !== undefined) bidObj.internalRemarks = internalRemarks;

      bidObj.activityHistory.push({
        action: 'UPDATED',
        performedBy: req.user._id,
        details: 'Draft bid application updated'
      });

      await bidObj.save();

      await logAudit({
        organizationId: req.organization._id,
        userId: req.user._id,
        action: 'UPDATE',
        module: 'bid',
        targetId: bidObj._id,
        details: `Updated draft bid application for tender ${tender}`
      });

      return res.status(200).json({
        success: true,
        message: 'Bid application draft updated successfully',
        data: bidObj
      });
    }

    bidObj = await BidApplication.create({
      organization: req.organization._id,
      tender,
      title: title || tenderDoc.title,
      status: status || 'draft',
      bidAmount: bidAmountObj,
      financialQuotation: bidAmountObj,
      estimatedCost: estimatedCost || 0,
      emdAmount: emdAmount || 0,
      securityDeposit: securityDeposit || 0,
      performanceGuarantee: performanceGuarantee || 0,
      processingFees: processingFees || 0,
      otherExpenses: otherExpenses || 0,
      paymentStatus: paymentStatus || 'pending',
      leadUser: req.user._id,
      assignedTeam: assignedTeam || [],
      notes: notes || '',
      internalRemarks: internalRemarks || '',
      activityHistory: [{
        action: 'CREATED',
        performedBy: req.user._id,
        details: 'Bid application created'
      }]
    });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'CREATE',
      module: 'bid',
      targetId: bidObj._id,
      details: `Created bid application for tender ${tender}`
    });

    res.status(201).json({
      success: true,
      message: 'Bid application created successfully',
      data: bidObj
    });
  } catch (error) {
    next(error);
  }
};



// @desc    List bid applications
// @route    GET /api/v1/bids
// @access   Private
exports.listBids = async (req, res, next) => {
  try {
    const { status, tender, search, paymentStatus } = req.query;
    const query = { organization: req.organization._id, isDeleted: false };
    if (status) query.status = status;
    if (tender) query.tender = tender;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }

    const bids = await BidApplication.find(query)
      .populate('tender', 'title tenderNumber issuingAgency estimatedValue closingDate')
      .populate('leadUser', 'name email')
      .populate('assignedTeam', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Bids listed successfully',
      data: bids
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Get bid details with activity history & financials
// @route    GET /api/v1/bids/:id
// @access   Private
exports.getBidById = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    })
      .populate('tender')
      .populate('leadUser', 'name email')
      .populate('assignedTeam', 'name email')
      .populate('activityHistory.performedBy', 'name');

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }

    const quotedAmount = bid.financialSummary?.quotedAmount || bid.financialQuotation?.amount || bid.bidAmount?.amount || (typeof bid.financialQuotation === 'number' ? bid.financialQuotation : 0) || (typeof bid.bidAmount === 'number' ? bid.bidAmount : 0);
    const estimatedCost = bid.estimatedCost || 0;
    const totalExpenses = estimatedCost + (bid.emdAmount || 0) + (bid.securityDeposit || 0) + (bid.performanceGuarantee || 0) + (bid.processingFees || 0) + (bid.otherExpenses || 0);
    const expectedProfit = quotedAmount - totalExpenses;
    const profitMargin = quotedAmount > 0 ? (expectedProfit / quotedAmount) * 100 : 0;

    res.status(200).json({
      success: true,
      message: 'Bid details fetched successfully',
      data: {
        ...bid.toObject(),
        financialSummary: {
          quotedAmount,
          tenderEstimatedValue: bid.tender?.estimatedValue || 0,
          estimatedCost,
          emdAmount: bid.emdAmount || 0,
          securityDeposit: bid.securityDeposit || 0,
          performanceGuarantee: bid.performanceGuarantee || 0,
          processingFees: bid.processingFees || 0,
          otherExpenses: bid.otherExpenses || 0,
          totalBidCost: totalExpenses,
          expectedProfit,
          profitMargin: parseFloat(profitMargin.toFixed(2))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update bid application
// @route    PUT /api/v1/bids/:id
// @access   Private
exports.updateBid = async (req, res, next) => {
  try {
    let bid = await BidApplication.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    });

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }

    const newStatus = req.body.status;
    if (newStatus && newStatus === 'submitted') {
      const approval = await Approval.findOne({
        bidApplication: bid._id,
        organization: req.organization._id,
        isDeleted: false
      }).sort({ createdAt: -1 });

      if (approval && approval.status !== 'approved') {
        return res.status(400).json({
          success: false,
          message: 'Cannot submit bid. Requires internal executive approval first.'
        });
      }
      req.body.submissionDate = Date.now();
    }

    const updateData = { ...req.body };
    if (updateData.financialQuotation) {
      updateData.bidAmount = updateData.financialQuotation;
    }

    const historyEntry = {
      action: newStatus ? `STATUS_UPDATED_${newStatus.toUpperCase()}` : 'UPDATED',
      performedBy: req.user._id,
      details: `Updated bid application details${newStatus ? `. Status changed to ${newStatus}` : ''}`
    };

    bid = await BidApplication.findByIdAndUpdate(
      req.params.id,
      {
        ...updateData,
        $push: { activityHistory: historyEntry }
      },
      { new: true, runValidators: true }
    )
      .populate('tender')
      .populate('leadUser', 'name email')
      .populate('assignedTeam', 'name email');

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPDATE',
      module: 'bid',
      targetId: bid._id,
      details: `Updated bid ${bid.title || bid._id}`
    });

    res.status(200).json({
      success: true,
      message: 'Bid updated successfully',
      data: bid
    });
  } catch (error) {
    next(error);
  }
};


exports.getBidDashboard = async (req, res, next) => {
  try {
    const orgId = req.organization._id;
    const total = await BidApplication.countDocuments({ organization: orgId, isDeleted: false });
    const draft = await BidApplication.countDocuments({ organization: orgId, isDeleted: false, status: 'draft' });
    const submitted = await BidApplication.countDocuments({ organization: orgId, isDeleted: false, status: 'submitted' });
    const underReview = await BidApplication.countDocuments({ organization: orgId, isDeleted: false, status: { $in: ['review', 'under_review'] } });
    const approved = await BidApplication.countDocuments({ organization: orgId, isDeleted: false, status: 'approved' });
    const rejected = await BidApplication.countDocuments({ organization: orgId, isDeleted: false, status: { $in: ['rejected', 'lost'] } });

    res.status(200).json({
      success: true,
      message: 'Bid dashboard statistics retrieved successfully',
      data: {
        summary: { total, draft, submitted, underReview, approved, rejected }
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteBid = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }
    bid.isDeleted = true;
    await bid.save();
    res.status(200).json({ success: true, message: 'Bid deleted successfully', data: {} });
  } catch (error) {
    next(error);
  }
};

const TenderDocumentRequirement = require('../models/TenderDocumentRequirement');
const Document = require('../models/Document');


exports.submitBid = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false }).populate('tender');
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }

    if (bid.tender) {
      const requirements = await TenderDocumentRequirement.find({
        tender: bid.tender._id,
        organization: req.organization._id,
        isMandatory: true
      });

      const orgDocs = await Document.find({
        organization: req.organization._id,
        isDeleted: false
      });

      const now = new Date();
      const missingMandatory = [];

      for (const reqDoc of requirements) {
        const found = orgDocs.find(od => 
          od.name.toLowerCase().includes(reqDoc.documentName.toLowerCase()) ||
          reqDoc.documentName.toLowerCase().includes(od.name.toLowerCase()) ||
          od.category.toLowerCase() === reqDoc.documentName.toLowerCase()
        );

        if (!found) {
          missingMandatory.push(reqDoc.documentName);
        } else if (found.expiryDate && new Date(found.expiryDate) < now) {
          missingMandatory.push(`${reqDoc.documentName} (Expired)`);
        }
      }

      if (missingMandatory.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot submit application. Missing or expired mandatory tender documents: ${missingMandatory.join(', ')}`,
          missingDocuments: missingMandatory
        });
      }
    }

    bid.status = 'submitted';
    bid.submissionDate = new Date();
    bid.activityHistory.push({ action: 'SUBMITTED', performedBy: req.user._id, details: 'Bid submitted' });
    await bid.save();
    res.status(200).json({ success: true, message: 'Bid submitted successfully', data: bid });
  } catch (error) {
    next(error);
  }
};

exports.withdrawBid = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }
    bid.status = 'withdrawn';
    bid.activityHistory.push({ action: 'WITHDRAWN', performedBy: req.user._id, details: 'Bid withdrawn' });
    await bid.save();
    res.status(200).json({ success: true, message: 'Bid withdrawn successfully', data: bid });
  } catch (error) {
    next(error);
  }
};

exports.updateBidStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const bid = await BidApplication.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }
    bid.status = status;
    bid.activityHistory.push({ action: 'STATUS_UPDATED', performedBy: req.user._id, details: `Status updated to ${status}` });
    await bid.save();
    res.status(200).json({ success: true, message: 'Bid status updated successfully', data: bid });
  } catch (error) {
    next(error);
  }
};

exports.uploadBidDocument = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }
    const { name, fileUrl, fileType, documentType } = req.body;
    bid.documents.push({
      name,
      fileUrl,
      fileType: fileType || 'application/pdf',
      documentType: documentType || 'supporting',
      uploadedBy: req.user._id
    });
    await bid.save();
    res.status(201).json({ success: true, message: 'Document attached successfully', data: bid });
  } catch (error) {
    next(error);
  }
};

exports.deleteBidDocument = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }
    bid.documents = bid.documents.filter(doc => doc._id.toString() !== req.params.docId);
    await bid.save();
    res.status(200).json({ success: true, message: 'Document deleted successfully', data: bid });
  } catch (error) {
    next(error);
  }
};

exports.getBidHistory = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false })
      .populate('activityHistory.performedBy', 'name email');
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }
    res.status(200).json({ success: true, message: 'Bid history retrieved successfully', data: bid.activityHistory });
  } catch (error) {
    next(error);
  }
};

