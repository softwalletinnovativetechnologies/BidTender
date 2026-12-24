const Task = require('../models/Task');
const Approval = require('../models/Approval');
const BidApplication = require('../models/BidApplication');
const { logAudit } = require('../utils/auditLogger');

// @desc    Create task
// @route    POST /api/v1/tasks
// @access   Private
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo, dueDate, priority, tender, bidApplication } = req.body;

    const task = await Task.create({
      organization: req.organization._id,
      title,
      description: description || '',
      assignedTo,
      createdBy: req.user._id,
      dueDate,
      priority: priority || 'medium',
      tender: tender || null,
      bidApplication: bidApplication || null,
      activityHistory: [{
        action: 'CREATED',
        performedBy: req.user._id,
        details: 'Task created'
      }]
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

// @desc    List tasks with filters, search, and overdue identification
// @route    GET /api/v1/tasks
// @access   Private
exports.listTasks = async (req, res, next) => {
  try {
    const { status, assignedTo, priority, tender, bidApplication, search } = req.query;
    const query = { organization: req.organization._id, isDeleted: false };
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;
    if (priority) query.priority = priority;
    if (tender) query.tender = tender;
    if (bidApplication) query.bidApplication = bidApplication;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('tender', 'title tenderNumber')
      .populate('bidApplication', 'title status')
      .sort({ dueDate: 1 });

    const now = new Date();
    const enhancedTasks = tasks.map(task => {
      const taskObj = task.toObject();
      const isOverdue = taskObj.status !== 'completed' && new Date(taskObj.dueDate) < now;
      return { ...taskObj, isOverdue };
    });

    res.status(200).json({
      success: true,
      message: 'Tasks listed successfully',
      data: enhancedTasks
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Get task by ID
// @route    GET /api/v1/tasks/:id
// @access   Private
exports.getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('tender', 'title tenderNumber')
      .populate('bidApplication', 'title status');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const taskObj = task.toObject();
    const isOverdue = taskObj.status !== 'completed' && new Date(taskObj.dueDate) < new Date();

    res.status(200).json({
      success: true,
      message: 'Task details fetched successfully',
      data: { ...taskObj, isOverdue }
    });
  } catch (error) {
    next(error);
  }
};
// @desc    Update task status, comments, or details
// @route    PUT /api/v1/tasks/:id
// @access   Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const { status, comment, ...restBody } = req.body;
    const updatePayload = { ...restBody };
    if (status) updatePayload.status = status;

    const historyEntry = {
      action: status ? `STATUS_UPDATED_${status.toUpperCase()}` : 'UPDATED',
      performedBy: req.user._id,
      details: `Updated task details${status ? `. Status changed to ${status}` : ''}`
    };

    const pushOps = { $push: { activityHistory: historyEntry } };
    if (comment) {
      pushOps.$push.comments = { user: req.user._id, text: comment };
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        ...updatePayload,
        ...pushOps
      },
      { new: true, runValidators: true }
    )
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('tender', 'title tenderNumber')
      .populate('bidApplication', 'title status');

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
    const { bidApplication, approver, comments, stageName, level } = req.body;

    const bid = await BidApplication.findOne({ _id: bidApplication, organization: req.organization._id, isDeleted: false });
    if (!bid) {
      return res.status(404).json({ success: false, message: 'Bid application not found' });
    }

    const approval = await Approval.create({
      organization: req.organization._id,
      bidApplication,
      requestedBy: req.user._id,
      approver,
      status: 'pending',
      comments: comments || '',
      stageName: stageName || 'Executive Review',
      level: level || 1,
      approvalHistory: [{
        action: 'SUBMITTED',
        performedBy: req.user._id,
        comments: comments || 'Submitted for approval'
      }]
    });

    bid.status = 'review';
    await bid.save();

    res.status(201).json({
      success: true,
      message: 'Approval request submitted successfully',
      data: approval
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List approval requests
// @route    GET /api/v1/approvals
// @access   Private
exports.listApprovals = async (req, res, next) => {
  try {
    const { status, approver, bidApplication } = req.query;
    const query = { organization: req.organization._id, isDeleted: false };
    if (status) query.status = status;
    if (approver) query.approver = approver;
    if (bidApplication) query.bidApplication = bidApplication;

    const approvals = await Approval.find(query)
      .populate('bidApplication', 'title status tender financialQuotation')
      .populate('requestedBy', 'name email')
      .populate('approver', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Approvals listed successfully',
      data: approvals
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get approval by ID
// @route    GET /api/v1/approvals/:id
// @access   Private
exports.getApprovalById = async (req, res, next) => {
  try {
    const approval = await Approval.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false })
      .populate({
        path: 'bidApplication',
        populate: { path: 'tender' }
      })
      .populate('requestedBy', 'name email')
      .populate('approver', 'name email')
      .populate('approvalHistory.performedBy', 'name');

    if (!approval) {
      return res.status(404).json({ success: false, message: 'Approval request not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Approval details fetched successfully',
      data: approval
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve, reject, or request changes
// @route    PUT /api/v1/approvals/:id
// @access   Private
exports.updateApproval = async (req, res, next) => {
  try {
    let approval = await Approval.findOne({ _id: req.params.id, organization: req.organization._id, isDeleted: false });
    if (!approval) {
      return res.status(404).json({ success: false, message: 'Approval request not found' });
    }

    const { status, comments } = req.body;
    if (!['approved', 'rejected', 'changes_requested'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid approval status' });
    }

    approval.status = status;
    approval.comments = comments || approval.comments;
    approval.decidedAt = Date.now();
    approval.approvalHistory.push({
      action: status.toUpperCase(),
      performedBy: req.user._id,
      comments: comments || ''
    });
    await approval.save();

    const bid = await BidApplication.findById(approval.bidApplication);
    if (bid) {
      if (status === 'approved') {
        bid.status = 'approved';
      } else if (status === 'rejected') {
        bid.status = 'rejected';
      } else if (status === 'changes_requested') {
        bid.status = 'draft';
      }
      await bid.save();
    }

    res.status(200).json({
      success: true,
      message: `Approval request ${status} successfully`,
      data: approval
    });
  } catch (error) {
    next(error);
  }
};

