const User = require('../models/user.model');
const Task = require('../models/task.model');

// @desc    Get all users
// @route   GET /api/v1/admin/users
// @access  Admin
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user role
// @route   PUT /api/v1/admin/users/:id/role
// @access  Admin
exports.updateUserRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Toggle role or set from body? Prompt says "Toggle user <-> admin".
    // I'll implement toggle logic if no role provided, or use body if explicit.
    // "Toggle user <-> admin" usually implies a specific action.
    
    if (user.role === 'user') {
        user.role = 'admin';
    } else {
        user.role = 'user';
    }

    await user.save();

    res.status(200).json({
      success: true,
      data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user
// @route   DELETE /api/v1/admin/users/:id
// @access  Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Optional: Delete user's tasks or reassign?
    // Usually we delete cascade or keep them.
    // I'll leave them but maybe nullify createdBy?
    // Mongoose middleware is better for this.
    // For now, simple delete.
    // A clean implementation should probably delete tasks created by user.
    await Task.deleteMany({ createdBy: user._id });

    // user.remove() is deprecated
    await User.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};
