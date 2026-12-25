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
  confirmExtractedInfo,
  getTenderDocumentRequirements,
  analyzeTenderBidDecision,
  getTenderBidDecision,
  addTenderDocumentRequirement,
  deleteTenderDocumentRequirement,
  deleteTenderDocument,
  analyzeTenderWithAI,
  analyzeTenderComplianceMatrix,
  getTenderComplianceMatrix,
  updateComplianceRequirementStatus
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
router.delete('/:id/documents/:docId', deleteTenderDocument);
router.post('/:id/documents/:docId/extract', extractPdfData);
router.post('/:id/ai-analyze', analyzeTenderWithAI);
router.get('/:id/document-requirements', getTenderDocumentRequirements);
router.post('/:id/document-requirements', addTenderDocumentRequirement);
router.post('/:id/bid-decision', analyzeTenderBidDecision);
router.get('/:id/bid-decision', getTenderBidDecision);
router.post('/:id/compliance-analysis', analyzeTenderComplianceMatrix);
router.get('/:id/compliance-analysis', getTenderComplianceMatrix);
router.put('/:id/compliance-analysis/requirements/:reqId', updateComplianceRequirementStatus);

router.delete('/:id/document-requirements/:reqId', deleteTenderDocumentRequirement);

router.put('/:id/confirm-extraction', confirmExtractedInfo);

module.exports = router;
