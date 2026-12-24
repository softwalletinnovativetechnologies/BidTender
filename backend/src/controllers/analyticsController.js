const Tender = require('../models/Tender');
const BidApplication = require('../models/BidApplication');
const Task = require('../models/Task');
const OrganizationMember = require('../models/OrganizationMember');

// @desc    Get organization dashboard analytics summary with optional filtering
// @route    GET /api/v1/analytics/summary
// @access   Private
exports.getAnalyticsSummary = async (req, res, next) => {
  try {
    const orgId = req.organization._id;
    const { startDate, endDate, status, category } = req.query;

    const tenderMatch = { organization: orgId, isDeleted: false };
    const bidMatch = { organization: orgId, isDeleted: false };
    const taskMatch = { organization: orgId, isDeleted: false };

    if (startDate || endDate) {
      tenderMatch.createdAt = {};
      bidMatch.createdAt = {};
      taskMatch.createdAt = {};
      if (startDate) {
        tenderMatch.createdAt.$gte = new Date(startDate);
        bidMatch.createdAt.$gte = new Date(startDate);
        taskMatch.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        tenderMatch.createdAt.$lte = new Date(endDate);
        bidMatch.createdAt.$lte = new Date(endDate);
        taskMatch.createdAt.$lte = new Date(endDate);
      }
    }

    if (status) {
      tenderMatch.status = status;
      bidMatch.status = status;
    }

    if (category) {
      tenderMatch.category = category;
    }

    const totalTenders = await Tender.countDocuments(tenderMatch);
    const tendersByStatus = await Tender.aggregate([
      { $match: tenderMatch },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const totalBids = await BidApplication.countDocuments(bidMatch);
    const bidsByStatus = await BidApplication.aggregate([
      { $match: bidMatch },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const totalTasks = await Task.countDocuments(taskMatch);
    const tasksByStatus = await Task.aggregate([
      { $match: taskMatch },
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

// @desc    Export analytics and reports as CSV
// @route    GET /api/v1/analytics/export-csv
// @access   Private
exports.exportAnalyticsCsv = async (req, res, next) => {
  try {
    const orgId = req.organization._id;
    const tenders = await Tender.find({ organization: orgId, isDeleted: false }).sort({ createdAt: -1 });

    let csv = 'Tender ID,Title,Reference Number,Status,Budget,Category,Deadline,Created At\n';
    tenders.forEach(t => {
      const title = `"${(t.title || '').replace(/"/g, '""')}"`;
      const ref = `"${(t.referenceNumber || '').replace(/"/g, '""')}"`;
      const status = t.status || '';
      const budget = t.budget?.amount || 0;
      const category = `"${(t.category || '').replace(/"/g, '""')}"`;
      const deadline = t.submissionDeadline ? new Date(t.submissionDeadline).toISOString().split('T')[0] : '';
      const createdAt = t.createdAt ? new Date(t.createdAt).toISOString().split('T')[0] : '';
      csv += `${t._id},${title},${ref},${status},${budget},${category},${deadline},${createdAt}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bidpilot_analytics_report.csv"');
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};
