const Task = require('../models/Task');
const Approval = require('../models/Approval');

// @desc    Create task
// @route    POST /api/v1/tasks
// @access   Private
exports.createTask = async (req, res, next) => {
  try {
    const task = await Task.create({
      ...req.body,
      organization: req.organization._id,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List tasks
// @route    GET /api/v1/tasks
// @access   Private
exports.listTasks = async (req, res, next) => {
  try {
    const { status, assignedTo } = req.query;
    const query = { organization: req.organization._id, isDeleted: false };
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');

    res.status(200).json({
      success: true,
      message: 'Tasks listed successfully',
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status
// @route    PUT /api/v1/tasks/:id
// @access   Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit approval request
// @route    POST /api/v1/approvals
// @access   Private
exports.createApproval = async (req, res, next) => {
  try {
    const approval = await Approval.create({
      ...req.body,
      organization: req.organization._id,
      requestedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Approval request submitted successfully',
      data: approval
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject request
// @route    PUT /api/v1/approvals/:id
// @access   Private
exports.updateApproval = async (req, res, next) => {
  try {
    let approval = await Approval.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!approval) {
      return res.status(404).json({ success: false, message: 'Approval request not found' });
    }

    const { status, comments } = req.body;
    approval.status = status;
    approval.comments = comments || approval.comments;
    approval.decidedAt = Date.now();
    await approval.save();

    res.status(200).json({
      success: true,
      message: `Approval request ${status} successfully`,
      data: approval
    });
  } catch (error) {
    next(error);
  }
};
