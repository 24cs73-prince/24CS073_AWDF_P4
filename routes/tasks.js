const express = require('express');
const router = express.Router();
const { validateTaskId } = require('../middlewares/validators');

// In-memory data store for tasks
let tasks = [
  {
    id: 1,
    title: 'Design API Architecture',
    description: 'Outline the data models, middleware pipeline, and routing flow.',
    completed: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString() // 2 days ago
  },
  {
    id: 2,
    title: 'Implement Custom Middleware',
    description: 'Create logging, content-type verification, and error handling components.',
    completed: true,
    createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
  },
  {
    id: 3,
    title: 'Build Sleek Dashboard UI',
    description: 'Design a responsive, elegant front-end workspace in vanilla CSS and JS.',
    completed: false,
    createdAt: new Date().toISOString()
  }
];

let nextId = 4;

/**
 * GET /tasks
 * Retrieve all tasks
 */
router.get('/', (req, res) => {
  res.status(200).json(tasks);
});

/**
 * GET /tasks/:id
 * Retrieve a specific task by ID
 * Uses validateTaskId middleware to verify id format
 */
router.get('/:id', validateTaskId, (req, res) => {
  const task = tasks.find(t => t.id === req.taskId);
  if (!task) {
    return res.status(404).json({
      error: 'Task Not Found',
      message: `No task exists with ID ${req.taskId}`
    });
  }
  res.status(200).json(task);
});

/**
 * POST /tasks
 * Create a new task
 */
router.post('/', (req, res) => {
  const { title, description } = req.body;

  // Basic title validation
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Title is required and must be a non-empty string.'
    });
  }

  const newTask = {
    id: nextId++,
    title: title.trim(),
    description: description ? description.trim() : '',
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

/**
 * PUT /tasks/:id
 * Update an existing task (full or partial update)
 * Uses validateTaskId middleware
 */
router.put('/:id', validateTaskId, (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === req.taskId);
  if (taskIndex === -1) {
    return res.status(404).json({
      error: 'Task Not Found',
      message: `No task exists with ID ${req.taskId} to update.`
    });
  }

  const { title, description, completed } = req.body;
  const currentTask = tasks[taskIndex];

  // Title validation if provided
  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Title must be a non-empty string if provided.'
    });
  }

  // Completed validation if provided
  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Completed state must be a boolean (true/false) if provided.'
    });
  }

  // Update properties
  if (title !== undefined) currentTask.title = title.trim();
  if (description !== undefined) currentTask.description = description.trim();
  if (completed !== undefined) currentTask.completed = completed;

  res.status(200).json(currentTask);
});

/**
 * DELETE /tasks/:id
 * Delete a task by ID
 * Uses validateTaskId middleware
 */
router.delete('/:id', validateTaskId, (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === req.taskId);
  if (taskIndex === -1) {
    return res.status(404).json({
      error: 'Task Not Found',
      message: `No task exists with ID ${req.taskId} to delete.`
    });
  }

  const deletedTask = tasks.splice(taskIndex, 1)[0];
  res.status(200).json({
    message: 'Task deleted successfully',
    task: deletedTask
  });
});

module.exports = router;
