const express = require('express');
const router = express.Router();
const {
  register,
  getAllUsers,
  getAllEmployees,
  createUser,
  updateUserStatus,
  getUserById
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   POST /api/users/register
// @desc    Register a new user (Keep this for backward compatibility)
// @access  Public
router.post('/register', register);

// @route   GET /api/users
// @desc    Get all users (Manager only)
// @access  Private (Manager only)
router.get('/', protect, authorize('manager'), getAllUsers);

// @route   GET /api/users/employees
// @desc    Get all employees (Manager only)
// @access  Private (Manager only)
router.get('/employees', protect, authorize('manager'), getAllEmployees);

// @route   POST /api/users/create
// @desc    Create new user (Manager only)
// @access  Private (Manager only)
router.post('/create', protect, authorize('manager'), createUser);

// @route   PUT /api/users/:id/status
// @desc    Update user status (Manager only)
// @access  Private (Manager only)
router.put('/:id/status', protect, authorize('manager'), updateUserStatus);

// @route   GET /api/users/:id
// @desc    Get user by ID (Manager only)
// @access  Private (Manager only)
router.get('/:id', protect, authorize('manager'), getUserById);

module.exports = router;
