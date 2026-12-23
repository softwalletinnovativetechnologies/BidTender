const express = require('express');
const router = express.Router();
const {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  createApproval,
  listApprovals,
  getApprovalById,
  updateApproval
} = require('../controllers/taskApprovalController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.post('/tasks', createTask);
router.get('/tasks', listTasks);
router.get('/tasks/:id', getTaskById);
router.put('/tasks/:id', updateTask);

router.post('/approvals', createApproval);
router.get('/approvals', listApprovals);
router.get('/approvals/:id', getApprovalById);
router.put('/approvals/:id', updateApproval);

module.exports = router;

