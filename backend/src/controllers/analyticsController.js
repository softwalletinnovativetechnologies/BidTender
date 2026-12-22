const Tender = require('../models/Tender');
const BidApplication = require('../models/BidApplication');
const Task = require('../models/Task');
const OrganizationMember = require('../models/OrganizationMember');

// @desc    Get organization dashboard analytics summary
// @route    GET /api/v1/analytics/summary
// @access   Private
exports.getAnalyticsSummary = async (req, res, next) => {
  try {
    const orgId = req.organization._id;

    const totalTenders = await Tender.countDocuments({ organization: orgId, isDeleted: false });
    const tendersByStatus = await Tender.aggregate([
      { $match: { organization: orgId, isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const totalBids = await BidApplication.countDocuments({ organization: orgId, isDeleted: false });
    const bidsByStatus = await BidApplication.aggregate([
      { $match: { organization: orgId, isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const totalTasks = await Task.countDocuments({ organization: orgId, isDeleted: false });
    const tasksByStatus = await Task.aggregate([
      { $match: { organization: orgId, isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const memberCount = await OrganizationMember.countDocuments({ organization: orgId, status: 'active' });

    res.status(200).json({
      success: true,
      message: 'Analytics summary fetched successfully',
      data: {
        tenders: {
          total: totalTenders,
          byStatus: tendersByStatus
        },
        bids: {
          total: totalBids,
          byStatus: bidsByStatus
        },
        tasks: {
          total: totalTasks,
          byStatus: tasksByStatus
        },
        teamMembers: memberCount
      }
    });
  } catch (error) {
    next(error);
  }
};
