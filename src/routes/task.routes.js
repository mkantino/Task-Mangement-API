const express = require('express');
const { check } = require('express-validator');
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  getTaskStats
} = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(
    [
      check('title', 'Title is required').not().isEmpty(),
      check('status', 'Status must be pending, in-progress, or completed')
        .optional()
        .isIn(['pending', 'in-progress', 'completed']),
      check('priority', 'Priority must be low, medium, or high')
        .optional()
        .isIn(['low', 'medium', 'high']),
      check('dueDate', 'Due date must be a valid date').optional().isISO8601().toDate(),
    ],
    createTask
  )
  .get(getTasks);

router.get('/stats', getTaskStats);

router
  .route('/:id')
  .get(getTask)
  .put(
    [
      check('status', 'Status must be pending, in-progress, or completed')
        .optional()
        .isIn(['pending', 'in-progress', 'completed']),
      check('priority', 'Priority must be low, medium, or high')
        .optional()
        .isIn(['low', 'medium', 'high']),
      check('dueDate', 'Due date must be a valid date').optional().isISO8601().toDate(),
    ],
    updateTask
  )
  .delete(deleteTask);

module.exports = router;
