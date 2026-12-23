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

    const bidAmountVal = financialQuotation?.amount || financialQuotation || 0;
    const bidObj = await BidApplication.create({
      organization: req.organization._id,
      tender,
      title: title || tenderDoc.title,
      status: status || 'draft',
      bidAmount: { amount: typeof bidAmountVal === 'object' ? bidAmountVal.amount : bidAmountVal, currency: financialQuotation?.currency || 'USD' },
      financialQuotation: { amount: typeof bidAmountVal === 'object' ? bidAmountVal.amount : bidAmountVal, currency: financialQuotation?.currency || 'USD' },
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

    const quotedAmount = bid.financialQuotation?.amount || bid.bidAmount?.amount || 0;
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

