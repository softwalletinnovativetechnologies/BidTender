const express = require('express');
const router = express.Router();
const { getOrganization, updateOrganization, listMembers, inviteMember } = require('../controllers/organizationController');
const { protect, requireOrganization, requireRole } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.get('/current', getOrganization);
router.put('/current', requireRole('owner', 'admin'), updateOrganization);
router.get('/members', listMembers);
router.post('/members/invite', requireRole('owner', 'admin'), inviteMember);

module.exports = router;
