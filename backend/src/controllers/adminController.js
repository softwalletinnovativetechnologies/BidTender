const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { logAudit } = require('../utils/auditLogger');

// @desc    Get platform statistics and tenant organizations (Super Admin)
// @route   GET /api/v1/admin/organizations
// @access  Super Admin
exports.adminListOrganizations = async (req, res, next) => {
  try {
    const orgs = await Organization.find({ isDeleted: false }).populate('owner', 'name email').sort({ createdAt: -1 });
    const userCount = await User.countDocuments();
    const orgCount = orgs.length;

    res.status(200).json({
      success: true,
      data: {
        platformStats: {
          totalOrganizations: orgCount,
          totalUsers: userCount
        },
        organizations: orgs
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate or deactivate organization tenant (Super Admin)
// @route   PUT /api/v1/admin/organizations/:id/status
// @access  Super Admin
exports.adminUpdateOrgStatus = async (req, res, next) => {
  try {
    const { isActive, subscriptionStatus } = req.body;
    let org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    if (subscriptionStatus) org.subscriptionStatus = subscriptionStatus;
    if (typeof isActive === 'boolean') {
      org.isDeleted = !isActive;
      if (!isActive) org.deletedAt = new Date();
      else org.deletedAt = null;
    }
    await org.save();

    await logAudit({
      organizationId: org._id,
      userId: req.user._id,
      action: 'UPDATE_STATUS',
      module: 'organization',
      targetId: org._id,
      details: `Super Admin updated organization status/subscription`
    });

    res.status(200).json({
      success: true,
      message: 'Organization status updated successfully',
      data: org
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tenant audit logs
// @route   GET /api/v1/audit-logs
// @access  Private (Org Admin / Super Admin)
exports.listAuditLogs = async (req, res, next) => {
  try {
    const orgId = req.organization._id;
    const logs = await AuditLog.find({ organization: orgId })
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};
