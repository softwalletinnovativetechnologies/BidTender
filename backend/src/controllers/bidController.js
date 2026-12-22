const BidApplication = require('../models/BidApplication');
const { logAudit } = require('../utils/auditLogger');

// @desc    Create bid application
// @route    POST /api/v1/bids
// @access   Private
exports.createBid = async (req, res, next) => {
  try {
    const bid = await BidApplication.create({
      ...req.body,
      organization: req.organization._id,
      leadUser: req.user._id
    });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'CREATE',
      module: 'bid',
      targetId: bid._id,
      details: `Created bid application for tender ${bid.tender}`
    });

    res.status(201).json({
      success: true,
      message: 'Bid application created successfully',
      data: bid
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
    const { status, tender } = req.query;
    const query = { organization: req.organization._id, isDeleted: false };
    if (status) query.status = status;
    if (tender) query.tender = tender;

    const bids = await BidApplication.find(query)
      .populate('tender', 'title tenderNumber issuingAgency')
      .populate('leadUser', 'name email');

    res.status(200).json({
      success: true,
      message: 'Bids listed successfully',
      data: bids
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bid details
// @route    GET /api/v1/bids/:id
// @access   Private
exports.getBidById = async (req, res, next) => {
  try {
    const bid = await BidApplication.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isDeleted: false
    }).populate('tender').populate('leadUser', 'name email');

    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Bid details fetched successfully',
      data: bid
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

    bid = await BidApplication.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    res.status(200).json({
      success: true,
      message: 'Bid updated successfully',
      data: bid
    });
  } catch (error) {
    next(error);
  }
};
