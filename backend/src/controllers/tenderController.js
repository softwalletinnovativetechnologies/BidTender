const Tender = require('../models/Tender');
const { logAudit } = require('../utils/auditLogger');

// @desc    Create tender
// @route    POST /api/v1/tenders
// @access   Private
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
      details: `Created tender ${tender.title}`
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

// @desc    List and search tenders with pagination & filtering
// @route    GET /api/v1/tenders
// @access   Private
exports.listTenders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, category, search, sort = '-createdAt' } = req.query;

    const query = { organization: req.organization._id, isDeleted: false };

    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$text = { $search: search };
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
// @route    GET /api/v1/tenders/:id
// @access   Private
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

    res.status(200).json({
      success: true,
      message: 'Tender details fetched successfully',
      data: tender
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update tender
// @route    PUT /api/v1/tenders/:id
// @access   Private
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
