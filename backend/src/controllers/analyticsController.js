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
    const { startDate, endDate, financialYear, status, category } = req.query;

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

    if (financialYear) {
      const parts = financialYear.split('-');
      const startYear = parseInt(parts[0], 10);
      const endYear = parts[1] ? parseInt(parts[1], 10) : startYear + 1;
      const fyStart = new Date(`${startYear}-04-01T00:00:00.000Z`);
      const fyEnd = new Date(`${endYear}-03-31T23:59:59.999Z`);

      tenderMatch.createdAt = { ...(tenderMatch.createdAt || {}), $gte: fyStart, $lte: fyEnd };
      bidMatch.createdAt = { ...(bidMatch.createdAt || {}), $gte: fyStart, $lte: fyEnd };
    }

    if (status) {
      tenderMatch.status = status;
      bidMatch.status = status;
    }

    if (category) {
      tenderMatch.category = category;
    }

    const totalTenders = await Tender.countDocuments(tenderMatch);
    const totalBids = await BidApplication.countDocuments(bidMatch);

    const wonBidsCount = await BidApplication.countDocuments({ ...bidMatch, status: 'won' });
    const lostBidsCount = await BidApplication.countDocuments({ ...bidMatch, status: { $in: ['lost', 'rejected'] } });
    const activeBidsCount = await BidApplication.countDocuments({ ...bidMatch, status: { $in: ['draft', 'in_progress', 'review', 'under_review', 'submitted', 'approved'] } });

    const wonTendersCount = await Tender.countDocuments({ ...tenderMatch, status: 'Won' });
    const lostTendersCount = await Tender.countDocuments({ ...tenderMatch, status: 'Lost' });
    const activeTendersCount = await Tender.countDocuments({ ...tenderMatch, status: { $in: ['Published', 'Under Review', 'discovered', 'evaluating', 'bidding', 'Applied', 'submitted'] } });

    const totalWon = Math.max(wonBidsCount, wonTendersCount);
    const totalLost = Math.max(lostBidsCount, lostTendersCount);
    const totalActive = Math.max(activeBidsCount, activeTendersCount);

    const completedBids = totalWon + totalLost;
    const winRate = completedBids > 0 ? Number(((totalWon / completedBids) * 100).toFixed(1)) : (totalBids > 0 ? Number(((totalWon / totalBids) * 100).toFixed(1)) : 0);

    const bidValueAgg = await BidApplication.aggregate([
      { $match: bidMatch },
      { $group: { _id: null, totalValue: { $sum: { $ifNull: ['$bidAmount.amount', '$bidAmount', 0] } } } }
    ]);
    const totalBidValue = bidValueAgg.length > 0 ? bidValueAgg[0].totalValue : 0;

    const tenderValueAgg = await Tender.aggregate([
      { $match: tenderMatch },
      { $group: { _id: null, totalValue: { $sum: { $ifNull: ['$estimatedValue.amount', 0] } } } }
    ]);
    const totalTenderValue = tenderValueAgg.length > 0 ? tenderValueAgg[0].totalValue : 0;

    const tendersByStatus = await Tender.aggregate([
      { $match: tenderMatch },
      { $group: { _id: { $toLower: { $ifNull: ['$status', 'draft'] } }, count: { $sum: 1 } } }
    ]);

    const bidsByStatus = await BidApplication.aggregate([
      { $match: bidMatch },
      { $group: { _id: { $toLower: { $ifNull: ['$status', 'draft'] } }, count: { $sum: 1 } } }
    ]);

    const tenderCategories = await Tender.aggregate([
      { $match: tenderMatch },
      { $group: { _id: { $ifNull: ['$category', 'General'] }, count: { $sum: 1 }, totalValue: { $sum: { $ifNull: ['$estimatedValue.amount', 0] } } } },
      { $sort: { count: -1 } }
    ]);

    const monthlyTenderTrends = await Tender.aggregate([
      { $match: { organization: orgId, isDeleted: false } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
          totalValue: { $sum: { $ifNull: ['$estimatedValue.amount', 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthlyBidTrends = await BidApplication.aggregate([
      { $match: { organization: orgId, isDeleted: false } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
          wonCount: { $sum: { $cond: [{ $eq: ['$status', 'won'] }, 1, 0] } },
          totalValue: { $sum: { $ifNull: ['$bidAmount.amount', 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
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
        overview: {
          totalTenders,
          totalBidApplications: totalBids,
          wonBids: totalWon,
          lostBids: totalLost,
          activeBids: totalActive,
          totalBidValue: totalBidValue || totalTenderValue,
          winRate
        },
        tenders: {
          total: totalTenders,
          byStatus: tendersByStatus,
          categories: tenderCategories
        },
        bids: {
          total: totalBids,
          byStatus: bidsByStatus
        },
        trends: {
          monthlyTenders: monthlyTenderTrends,
          monthlyBids: monthlyBidTrends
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
