const express = require('express');
const router = express.Router();
const {
  createTender,
  listTenders,
  getTenderById,
  updateTender,
  deleteTender
} = require('../controllers/tenderController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.post('/', createTender);
router.get('/', listTenders);
router.get('/:id', getTenderById);
router.put('/:id', updateTender);
router.delete('/:id', deleteTender);

module.exports = router;
