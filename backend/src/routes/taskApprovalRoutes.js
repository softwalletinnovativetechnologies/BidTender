const express = require('express');
const router = express.Router();
const {
  createTask,
  listTasks,
  updateTask,
  createApproval,
  updateApproval
} = require('../controllers/taskApprovalController');
const { protect, requireOrganization } = require('../middleware/auth');

router.use(protect, requireOrganization);

router.post('/tasks', createTask);
router.get('/tasks', listTasks);
router.put('/tasks/:id', updateTask);

router.post('/approvals', createApproval);
router.put('/approvals/:id', updateApproval);

module.exports = router;
