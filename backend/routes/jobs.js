const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const JobLog = require('../models/JobLog');
const scheduler = require('../jobs/scheduler');

// ============ TASK ROUTES ============

/**
 * GET /api/tasks - List all tasks
 */
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/tasks/:id - Get single task
 */
router.get('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/tasks - Create new task
 */
router.post('/tasks', async (req, res) => {
  try {
    const { name, description, cronExpression, taskType, timeout, retryAttempts } = req.body;

    if (!name || !cronExpression || !taskType) {
      return res.status(400).json({
        success: false,
        message: 'name, cronExpression, and taskType are required',
      });
    }

    // Validate cron expression
    const cron = require('node-cron');
    if (!cron.validate(cronExpression)) {
      return res.status(400).json({
        success: false,
        message: `Invalid cron expression: ${cronExpression}`,
      });
    }

    const task = new Task({
      name,
      description,
      cronExpression,
      taskType,
      timeout: timeout || 30000,
      retryAttempts: retryAttempts || 3,
    });

    await task.save();

    // Schedule the new task
    scheduler.scheduleJob(task);

    res.status(201).json({
      success: true,
      message: 'Task created and scheduled',
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * PUT /api/tasks/:id - Update task
 */
router.put('/tasks/:id', async (req, res) => {
  try {
    const { name, description, cronExpression, taskType, isActive, timeout, retryAttempts } = req.body;

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Validate new cron expression if provided
    if (cronExpression) {
      const cron = require('node-cron');
      if (!cron.validate(cronExpression)) {
        return res.status(400).json({
          success: false,
          message: `Invalid cron expression: ${cronExpression}`,
        });
      }
    }

    // Update fields
    if (name) task.name = name;
    if (description !== undefined) task.description = description;
    if (cronExpression) task.cronExpression = cronExpression;
    if (taskType) task.taskType = taskType;
    if (timeout) task.timeout = timeout;
    if (retryAttempts) task.retryAttempts = retryAttempts;
    if (isActive !== undefined) {
      task.isActive = isActive;
      // Reschedule if status changed
      if (isActive) {
        scheduler.scheduleJob(task);
      } else {
        scheduler.stopJob(req.params.id);
      }
    }

    await task.save();

    // Reschedule if cron expression changed
    if (cronExpression) {
      scheduler.scheduleJob(task);
    }

    res.json({
      success: true,
      message: 'Task updated',
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * DELETE /api/tasks/:id - Delete task
 */
router.delete('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Stop the scheduled job
    scheduler.stopJob(req.params.id);

    res.json({
      success: true,
      message: 'Task deleted and stopped',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ JOB LOG ROUTES ============

/**
 * GET /api/logs - Get all job logs with pagination
 */
router.get('/logs', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const logs = await JobLog.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('taskId', 'name');

    const total = await JobLog.countDocuments();

    res.json({
      success: true,
      data: logs,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/logs/:taskId - Get logs for specific task
 */
router.get('/logs/task/:taskId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const logs = await JobLog.find({ taskId: req.params.taskId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await JobLog.countDocuments({ taskId: req.params.taskId });

    res.json({
      success: true,
      data: logs,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/logs/stats/summary - Get execution statistics
 */
router.get('/stats/summary', async (req, res) => {
  try {
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const totalRuns = await JobLog.countDocuments({ createdAt: { $gte: last24Hours } });
    const successfulRuns = await JobLog.countDocuments({
      createdAt: { $gte: last24Hours },
      status: 'success',
    });
    const failedRuns = await JobLog.countDocuments({
      createdAt: { $gte: last24Hours },
      status: 'failure',
    });

    const avgExecutionTime = await JobLog.aggregate([
      { $match: { createdAt: { $gte: last24Hours } } },
      { $group: { _id: null, avgTime: { $avg: '$executionTime' } } },
    ]);

    const stats = {
      period: 'Last 24 Hours',
      totalRuns,
      successfulRuns,
      failedRuns,
      successRate: totalRuns > 0 ? ((successfulRuns / totalRuns) * 100).toFixed(2) : 0,
      averageExecutionTime: avgExecutionTime[0]?.avgTime || 0,
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * DELETE /api/logs/:id - Delete log entry
 */
router.delete('/logs/:id', async (req, res) => {
  try {
    const log = await JobLog.findByIdAndDelete(req.params.id);
    if (!log) {
      return res.status(404).json({ success: false, message: 'Log not found' });
    }

    res.json({ success: true, message: 'Log deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ SCHEDULER CONTROL ROUTES ============

/**
 * POST /api/jobs/trigger/:taskId - Manually trigger a task
 */
router.post('/jobs/trigger/:taskId', async (req, res) => {
  try {
    const result = await scheduler.triggerTask(req.params.taskId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/jobs/active - Get active jobs
 */
router.get('/jobs/active', (req, res) => {
  try {
    const activeJobs = scheduler.getActiveJobs();
    res.json({
      success: true,
      data: activeJobs,
      activeCount: activeJobs.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/jobs/restart - Restart all scheduled jobs
 */
router.post('/jobs/restart', async (req, res) => {
  try {
    await scheduler.restartAllJobs();
    res.json({
      success: true,
      message: 'All scheduled jobs restarted',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
