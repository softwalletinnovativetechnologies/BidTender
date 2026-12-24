const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { logAudit } = require('../utils/auditLogger');

// @desc    Get platform statistics and tenant organizations with search, filter, pagination (Super Admin)
// @route   GET /api/v1/admin/organizations
// @access  Super Admin
exports.adminListOrganizations = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    let query = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      const matchingUsers = await User.find({ email: searchRegex }).select('_id');
      const userIds = matchingUsers.map(u => u._id);

      query.$or = [
        { name: searchRegex },
        { slug: searchRegex },
        { registrationNumber: searchRegex },
        { email: searchRegex },
        { owner: { $in: userIds } }
      ];
      if (search.match(/^[0-9a-fA-F]{24}$/)) {
        query.$or.push({ _id: search });
      }
    }

    if (status) {
      if (status === 'active') {
        query.isDeleted = false;
        query.subscriptionStatus = { $ne: 'cancelled' };
      } else if (status === 'suspended' || status === 'deactivated') {
        query.isDeleted = true;
      } else if (status === 'pending') {
        query.subscriptionStatus = 'trialing';
      }
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [orgs, total, totalOrgsCount, activeCount, suspendedCount, pendingCount, totalUsers] = await Promise.all([
      Organization.find(query)
        .populate('owner', 'name email role isActive')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Organization.countDocuments(query),
      Organization.countDocuments({}),
      Organization.countDocuments({ isDeleted: false }),
      Organization.countDocuments({ isDeleted: true }),
      Organization.countDocuments({ subscriptionStatus: 'trialing', isDeleted: false }),
      User.countDocuments()
    ]);

    const orgsWithUserCounts = await Promise.all(
      orgs.map(async (org) => {
        const userCount = await OrganizationMember.countDocuments({ organization: org._id, status: 'active' });
        const orgObj = org.toObject();
        orgObj.registeredUserCount = userCount;
        return orgObj;
      })
    );

    res.status(200).json({
      success: true,
      data: {
        platformStats: {
          totalOrganizations: totalOrgsCount,
          activeOrganizations: activeCount,
          suspendedOrganizations: suspendedCount,
          pendingOrganizations: pendingCount,
          totalUsers
        },
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1
        },
        organizations: orgsWithUserCounts
      }
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Get single organization detail for Super Admin
// @route   GET /api/v1/admin/organizations/:id
// @access  Super Admin
exports.adminGetOrganizationById = async (req, res, next) => {
  try {
    const org = await Organization.findById(req.params.id).populate('owner', 'name email role isActive avatar lastLogin');
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    const members = await OrganizationMember.find({ organization: org._id }).populate('user', 'name email role isActive avatar lastLogin');
    const auditLogs = await AuditLog.find({ organization: org._id }).populate('user', 'name email').sort({ createdAt: -1 }).limit(20);

    const orgObj = org.toObject();
    orgObj.members = members;
    orgObj.recentAuditLogs = auditLogs;

    res.status(200).json({
      success: true,
      data: orgObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get users belonging to specific organization (Super Admin tenant view)
// @route   GET /api/v1/admin/organizations/:id/users
// @access  Super Admin
exports.adminGetOrganizationUsers = async (req, res, next) => {
  try {
    const members = await OrganizationMember.find({ organization: req.params.id })
      .populate('user', 'name email role isActive avatar lastLogin createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: members
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate or suspend organization tenant (Super Admin)
// @route   PATCH /api/v1/admin/organizations/:id/status
// @access  Super Admin
exports.adminUpdateOrgStatus = async (req, res, next) => {
  try {
    const { isActive, status, subscriptionStatus, reason } = req.body;
    let org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ success: false, message: 'Organization not found' });
    }

    const previousStatus = org.isDeleted ? 'suspended' : 'active';
    let newIsDeleted = org.isDeleted;

    if (typeof isActive === 'boolean') {
      newIsDeleted = !isActive;
    } else if (status === 'active') {
      newIsDeleted = false;
    } else if (status === 'suspended' || status === 'deactivated') {
      newIsDeleted = true;
    }

    const isSuspending = !org.isDeleted && newIsDeleted;
    if (isSuspending && (!reason || reason.trim() === '')) {
      return res.status(400).json({
        success: false,
        message: 'A suspension reason is required when suspending an organization.'
      });
    }

    org.isDeleted = newIsDeleted;
    if (newIsDeleted) {
      org.deletedAt = new Date();
      if (subscriptionStatus) org.subscriptionStatus = subscriptionStatus;
    } else {
      org.deletedAt = null;
      if (subscriptionStatus) org.subscriptionStatus = subscriptionStatus;
      else if (org.subscriptionStatus === 'cancelled') org.subscriptionStatus = 'active';
    }

    await org.save();

    const newStatusStr = org.isDeleted ? 'suspended' : 'active';
    const actionName = isSuspending ? 'ORGANIZATION_SUSPENDED' : (!org.isDeleted && previousStatus === 'suspended' ? 'ORGANIZATION_ACTIVATED' : 'ORGANIZATION_STATUS_CHANGED');

    await logAudit({
      organizationId: org._id,
      userId: req.user._id,
      action: actionName,
      module: 'organization',
      targetId: org._id,
      details: `Super Admin changed organization status from ${previousStatus} to ${newStatusStr}. Reason: ${reason || 'N/A'}`
    });

    res.status(200).json({
      success: true,
      message: `Organization successfully ${newStatusStr}`,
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
