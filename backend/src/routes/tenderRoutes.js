const express = require('express');
const router = express.Router();
const {
  createTender,
  listTenders,
  getTenderDashboard,
  getTenderById,
  updateTender,
  deleteTender,
  uploadTenderDocument,
  listTenderDocuments,
  extractPdfData,
  confirmExtractedInfo
} = require('../controllers/tenderController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.get('/dashboard', getTenderDashboard);
router.post('/', createTender);
router.get('/', listTenders);
router.get('/:id', getTenderById);
router.put('/:id', updateTender);
router.delete('/:id', deleteTender);

// Tender Document & PDF Extraction Routes
router.post('/:id/documents', uploadTenderDocument);
router.get('/:id/documents', listTenderDocuments);
router.post('/:id/documents/:docId/extract', extractPdfData);
router.put('/:id/confirm-extraction', confirmExtractedInfo);

module.exports = router;
