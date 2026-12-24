const express = require('express');
const router = express.Router();
const { 
  adminListOrganizations, 
  adminGetOrganizationById,
  adminGetOrganizationUsers,
  adminUpdateOrgStatus, 
  listAuditLogs 
} = require('../controllers/adminController');
const { protect, requireOrganization } = require('../middleware/auth');

// Strict Super Admin Middleware
const requireSuperAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Super Admin authorization required'
    });
  }
  next();
};

router.get('/admin/organizations', protect, requireSuperAdmin, adminListOrganizations);
router.get('/admin/organizations/:id', protect, requireSuperAdmin, adminGetOrganizationById);
router.get('/admin/organizations/:id/users', protect, requireSuperAdmin, adminGetOrganizationUsers);
router.patch('/admin/organizations/:id/status', protect, requireSuperAdmin, adminUpdateOrgStatus);
router.put('/admin/organizations/:id/status', protect, requireSuperAdmin, adminUpdateOrgStatus); // Backward compatibility

router.get('/audit-logs', protect, requireOrganization, listAuditLogs);

module.exports = router;
