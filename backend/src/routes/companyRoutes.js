const express = require('express');
const router = express.Router();
const {
  getCompanyProfile,
  updateCompanyProfile,
  listQualifications,
  createQualification,
  updateQualification,
  deleteQualification,
  listDocuments,
  uploadDocument,
  getDocumentById,
  deleteDocument
} = require('../controllers/companyController');
const { protect, requireOrganization, requireRole } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.get('/profile', getCompanyProfile);
router.put('/profile', requireRole('owner', 'admin'), updateCompanyProfile);

router.get('/qualifications', listQualifications);
router.post('/qualifications', requireRole('owner', 'admin', 'manager'), createQualification);
router.put('/qualifications/:id', requireRole('owner', 'admin', 'manager'), updateQualification);
router.delete('/qualifications/:id', requireRole('owner', 'admin'), deleteQualification);

router.get('/documents', listDocuments);
router.post('/documents', uploadDocument);
router.get('/documents/:id', getDocumentById);
router.delete('/documents/:id', requireRole('owner', 'admin', 'manager'), deleteDocument);

module.exports = router;
