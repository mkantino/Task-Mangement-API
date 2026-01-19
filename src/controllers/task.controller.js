const Task = require('../models/task.model');
const { validationResult } = require('express-validator');

// @desc    Create new task
// @route   POST /api/v1/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // Auto-assign createdBy to logged-in user
    req.body.createdBy = req.user.id;
    
    // If assignedTo is not provided, default to creator? 
    // Prompt says "Auto-assign createdBy to logged-in user". doesn't specify assignedTo.
    // I will leave assignedTo optional or set it to createdBy if user wants self-assignment.
    // I'll set it to createdBy for now to ensure visibility for "Assignee" logic if needed.
    if (!req.body.assignedTo) {
        req.body.assignedTo = req.user.id;
    }

    const task = await Task.create(req.body);

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all tasks
// @route   GET /api/v1/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    let query;

    // Build query based on role
    if (req.user.role === 'admin') {
      query = Task.find();
    } else {
      // User: only own tasks (created or assigned)
      query = Task.find({
        $or: [{ createdBy: req.user.id }, { assignedTo: req.user.id }]
      });
    }

    // Filtering
    const { status, priority, keyword } = req.query;

    if (status) {
      query.where('status').equals(status);
    }

    if (priority) {
      query.where('priority').equals(priority);
    }

    if (keyword) {
      const regex = new RegExp(keyword, 'i');
      query.where({
          $or: [{ title: regex }, { description: regex }]
      });
    }

    const tasks = await query.populate('createdBy', 'name email').populate('assignedTo', 'name email');

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('createdBy', 'name email').populate('assignedTo', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Check permissions: Creator, Assignee, or Admin
    const isCreator = task.createdBy._id.toString() === req.user.id;
    const isAssignee = task.assignedTo && task.assignedTo._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAssignee && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this task' });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const isCreator = task.createdBy.toString() === req.user.id;
    const isAssignee = task.assignedTo && task.assignedTo.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAssignee && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this task' });
    }

    // Update logic
    if (isAdmin || isCreator) {
      // Can update all fields
      task = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });
    } else if (isAssignee) {
      // Can update status only
      // If user tries to update other fields, ignore or error? Protocol says "Assignee: update status only".
      // I'll silently filter or explicit check. explicit check is safer.
      const allowedUpdates = ['status'];
      const updates = Object.keys(req.body);
      const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

      // If they try to update something else, we can either throw error or just update status.
      // I will just update status from body if present.
      if (req.body.status) {
          task.status = req.body.status;
          await task.save();
      } else {
          // If no status provided but other fields were, warn or do nothing.
          // Let's strict check:
          if (!isValidOperation) {
              return res.status(403).json({ success: false, message: 'Assignees can only update status' });
          }
      }
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const isCreator = task.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isCreator && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
    }

    // task.remove() is deprecated in newer Mongoose
    await Task.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Task Statistics
// @route   GET /api/v1/tasks/stats
// @access  Private
exports.getTaskStats = async (req, res, next) => {
    try {
        let matchStage = {};

        // Different response for user vs admin
        // Filter matchStage
        if (req.user.role !== 'admin') {
            matchStage = { 
                $or: [
                    { createdBy: req.user._id }, // note: req.user._id is usually an ObjectId if from mongoose doc, but req.user.id is string. 
                    // Mongoose aggregate match needs ObjectId often if raw.
                    // auth middleware sets req.user = await User.findById... so it's a Mongoose doc.
                    // But in aggregation using $match, we should be careful.
                    // Let's use the mongoose doc _id
                    { createdBy: req.user._id },
                    { assignedTo: req.user._id }
                ]
            };
        }

        const stats = await Task.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalTasks: { $sum: 1 },
                    completed: { 
                        $sum: { 
                            $cond: [{ $eq: ["$status", "completed"] }, 1, 0] 
                        } 
                    },
                    pending: { 
                        $sum: { 
                            $cond: [{ $eq: ["$status", "pending"] }, 1, 0] 
                        } 
                    },
                    inProgress: { 
                        $sum: { 
                            $cond: [{ $eq: ["$status", "in-progress"] }, 1, 0] 
                        } 
                    },
                    byPriority: {
                        $push: { priority: "$priority" }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalTasks: 1,
                    completed: 1,
                    pending: 1,
                    inProgress: 1,
                    // Group by priority count is requested "grouped by priority"
                    groupedByPriority: {
                        high: {
                            $size: {
                                $filter: {
                                    input: "$byPriority",
                                    as: "p",
                                    cond: { $eq: ["$$p.priority", "high"] }
                                }
                            }
                        },
                        medium: {
                            $size: {
                                $filter: {
                                    input: "$byPriority",
                                    as: "p",
                                    cond: { $eq: ["$$p.priority", "medium"] }
                                }
                            }
                        },
                        low: {
                            $size: {
                                $filter: {
                                    input: "$byPriority",
                                    as: "p",
                                    cond: { $eq: ["$$p.priority", "low"] }
                                }
                            }
                        }
                    }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: stats[0] || {
                totalTasks: 0,
                completed: 0,
                pending: 0,
                inProgress: 0,
                groupedByPriority: { high: 0, medium: 0, low: 0 }
            } // Handle no tasks case
        });

    } catch (err) {
        next(err);
    }
}
