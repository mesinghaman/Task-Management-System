const Task = require('../models/task');
const User = require('../models/user');

// @desc    Create a new task
// @route   POST /api/tasks/add
// @access  Private
exports.createTask = async (req, res) => {
  try {
    const { title, description, dueDate, priority, assignedTo } = req.body;

    if (!title || !description || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and due date'
      });
    }

    // Check if task title already exists
    const existingTask = await Task.findOne({ title });
    if (existingTask) {
      return res.status(400).json({
        success: false,
        message: 'Task with this title already exists'
      });
    }

    const taskData = {
      title,
      description,
      dueDate,
      priority: priority || 'medium',
      createdBy: req.user.id
    };

    // If user is manager and assignedTo is provided
    if (req.user.role === 'manager' && assignedTo) {
      taskData.assignedTo = assignedTo;
    } else if (req.user.role === 'employee') {
      // Employee creates task for themselves
      taskData.assignedTo = req.user.id;
    }

    const task = await Task.create(taskData);
    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email');

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: populatedTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all tasks (role-based filtering)
// @route   GET /api/tasks
// @access  Private
exports.getAllTasks = async (req, res) => {
  try {
    let query = {};

    // Employee can only see their assigned tasks
    if (req.user.role === 'employee') {
      query.assignedTo = req.user.id;
    }
    // Manager can see all tasks

    const tasks = await Task.find(query)
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single task by title
// @route   GET /api/tasks/:title
// @access  Private
exports.getTaskByTitle = async (req, res) => {
  try {
    const { title } = req.params;
    
    let query = { title };
    
    // Employee can only see their assigned tasks
    if (req.user.role === 'employee') {
      query.assignedTo = req.user.id;
    }

    const task = await Task.findOne(query)
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/update
// @access  Private
exports.updateTask = async (req, res) => {
  try {
    const { title, newTitle, description, dueDate, priority, status, assignedTo } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Please provide task title'
      });
    }

    let query = { title };
    
    // Employee can only update their assigned tasks
    if (req.user.role === 'employee') {
      query.assignedTo = req.user.id;
    }

    const task = await Task.findOne(query);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or not authorized to update'
      });
    }

    // Update fields if provided
    if (newTitle && newTitle !== title) task.title = newTitle;
    if (description) task.description = description;
    if (dueDate) task.dueDate = dueDate;
    if (priority) task.priority = priority;
    if (status) task.status = status;
    
    // Only managers can reassign tasks
    if (req.user.role === 'manager' && assignedTo !== undefined) {
      task.assignedTo = assignedTo || null;
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email');

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/deletion
// @access  Private
exports.deleteTask = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Please provide task title'
      });
    }

    let query = { title };
    
    // Employee can only delete their assigned tasks
    if (req.user.role === 'employee') {
      query.assignedTo = req.user.id;
    }

    const task = await Task.findOne(query);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found or not authorized to delete'
      });
    }

    await Task.findByIdAndDelete(task._id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get tasks by employee (Manager only)
// @route   GET /api/tasks/employee/:employeeId
// @access  Private (Manager only)
exports.getTasksByEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const tasks = await Task.find({ assignedTo: employeeId })
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assign/Reassign task (Manager only)
// @route   PUT /api/tasks/assign
// @access  Private (Manager only)
exports.assignTask = async (req, res) => {
  try {
    const { taskTitle, assignedTo } = req.body;

    if (!taskTitle) {
      return res.status(400).json({
        success: false,
        message: 'Please provide task title'
      });
    }

    const task = await Task.findOne({ title: taskTitle });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    task.assignedTo = assignedTo || null;
    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'username email')
      .populate('createdBy', 'username email');

    res.status(200).json({
      success: true,
      message: 'Task assigned successfully',
      data: updatedTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
