const AuditLog = require('../models/AuditLog');

const logAudit = async ({ organizationId, userId, action, module, targetId = null, details = '', ipAddress = '' }) => {
  try {
    if (!organizationId || !userId) return;
    await AuditLog.create({
      organization: organizationId,
      user: userId,
      action,
      module,
      targetId,
      details,
      ipAddress
    });
  } catch (error) {
    console.error('Audit logging error:', error.message);
  }
};

module.exports = { logAudit };
