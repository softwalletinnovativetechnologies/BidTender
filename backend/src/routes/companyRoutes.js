const express = require('express');
const router = express.Router();
const {
  getCompanyProfile,
  updateCompanyProfile,
  listQualifications,
  createQualification,
  listDocuments,
  uploadDocument
} = require('../controllers/companyController');
const { protect, requireOrganization, requireRole } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.get('/profile', getCompanyProfile);
router.put('/profile', requireRole('owner', 'admin'), updateCompanyProfile);
router.get('/qualifications', listQualifications);
router.post('/qualifications', createQualification);
router.get('/documents', listDocuments);
router.post('/documents', uploadDocument);

module.exports = router;
