const express = require('express');
const router = express.Router();
const {
  createBid,
  listBids,
  getBidById,
  updateBid
} = require('../controllers/bidController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.post('/', createBid);
router.get('/', listBids);
router.get('/:id', getBidById);
router.put('/:id', updateBid);

module.exports = router;
