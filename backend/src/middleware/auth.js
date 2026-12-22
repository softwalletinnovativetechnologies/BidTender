const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OrganizationMember = require('../models/OrganizationMember');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route, token missing'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'bidtender_super_secret_jwt_key_2026_secure');
    
    req.user = await User.findById(decoded.id);

    if (!req.user || !req.user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists or is inactive'
      });
    }

    // Check if organization context is provided via header
    const orgId = req.headers['x-organization-id'] || req.query.organizationId || req.body.organizationId;
    if (orgId) {
      const membership = await OrganizationMember.findOne({
        organization: orgId,
        user: req.user._id,
        status: 'active'
      }).populate('organization');

      if (membership) {
        req.organization = membership.organization;
        req.membership = membership;
      }
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token failed'
    });
  }
};

const requireOrganization = async (req, res, next) => {
  if (!req.organization) {
    // If membership wasn't set by header, find user's default organization membership
    const membership = await OrganizationMember.findOne({
      user: req.user._id,
      status: 'active'
    }).populate('organization');

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: user does not belong to any active organization'
      });
    }

    req.organization = membership.organization;
    req.membership = membership;
  }
  next();
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.membership) {
      return res.status(403).json({
        success: false,
        message: 'Organization membership context required for role verification'
      });
    }

    if (!roles.includes(req.membership.role) && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: `User role (${req.membership.role}) is not authorized to access this route`
      });
    }

    next();
  };
};

module.exports = {
  protect,
  requireOrganization,
  requireRole
};
