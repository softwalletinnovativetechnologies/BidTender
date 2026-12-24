const express = require('express');
const router = express.Router();
const {
  getBidDashboard,
  createBid,
  listBids,
  getBidById,
  updateBid,
  deleteBid,
  submitBid,
  withdrawBid,
  updateBidStatus,
  uploadBidDocument,
  deleteBidDocument,
  getBidHistory
} = require('../controllers/bidController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.get('/dashboard', getBidDashboard);
router.post('/', createBid);
router.get('/', listBids);
router.get('/:id', getBidById);
router.put('/:id', updateBid);
router.delete('/:id', deleteBid);
router.post('/:id/submit', submitBid);
router.post('/:id/withdraw', withdrawBid);
router.put('/:id/status', updateBidStatus);
router.post('/:id/documents', uploadBidDocument);
router.delete('/:id/documents/:docId', deleteBidDocument);
router.get('/:id/history', getBidHistory);

module.exports = router;

