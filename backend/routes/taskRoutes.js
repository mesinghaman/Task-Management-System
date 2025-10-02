const express = require('express');
const router = express.Router();
const {
  createTask,
  getAllTasks,
  getTaskByTitle,
  updateTask,
  deleteTask,
  getTasksByEmployee,
  assignTask
} = require('../controllers/taskController'); // ✅ Import from taskController
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   POST /api/tasks/add
// @desc    Create a new task
// @access  Private
router.post('/add', protect, createTask);

// @route   GET /api/tasks
// @desc    Get all tasks (role-based)
// @access  Private
router.get('/', protect, getAllTasks);

// @route   GET /api/tasks/:title
// @desc    Get single task by title
// @access  Private
router.get('/:title', protect, getTaskByTitle);

// @route   PUT /api/tasks/update
// @desc    Update a task
// @access  Private
router.put('/update', protect, updateTask);

// @route   DELETE /api/tasks/deletion
// @desc    Delete a task
// @access  Private
router.delete('/deletion', protect, deleteTask);

// @route   GET /api/tasks/employee/:employeeId
// @desc    Get tasks by employee (Manager only)
// @access  Private (Manager only)
router.get('/employee/:employeeId', protect, authorize('manager'), getTasksByEmployee);

// @route   PUT /api/tasks/assign
// @desc    Assign/Reassign task (Manager only)
// @access  Private (Manager only)
router.put('/assign', protect, authorize('manager'), assignTask);

module.exports = router;
