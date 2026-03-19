const cron = require('node-cron');
const Task = require('../models/Task');
const JobLog = require('../models/JobLog');

const activeJobs = new Map(); // Store running cron jobs

/**
 * Log job execution
 */
async function logJob(taskId, taskName, status, message = '', error = null, executionTime = 0) {
  try {
    await JobLog.create({
      taskId,
      taskName,
      status,
      message,
      error: error ? error.toString() : null,
      executionTime,
      startTime: new Date(),
      endTime: status !== 'running' ? new Date() : null,
    });
  } catch (err) {
    console.error('❌ Error logging job:', err);
  }
}

/**
 * Example task: Delete stale records (documents older than 30 days)
 */
async function deleteStaleRecords() {
  const startTime = Date.now();
  const taskName = 'Delete Stale Records';
  const taskId = 'delete-stale-records';

  try {
    console.log('🔄 Running: Delete Stale Records...');
    
    // Example: Delete logs older than 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await JobLog.deleteMany({ createdAt: { $lt: thirtyDaysAgo } });
    
    const message = `Deleted ${result.deletedCount} stale records older than 30 days`;
    console.log('✅', message);
    
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', message, null, executionTime);
  } catch (error) {
    console.error('❌ Delete stale records failed:', error.message);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Task failed', error, executionTime);
  }
}

/**
 * Example task: Send email summary
 */
async function sendEmailSummary() {
  const startTime = Date.now();
  const taskName = 'Send Email Summary';
  const taskId = 'send-email-summary';

  try {
    console.log('🔄 Running: Send Email Summary...');
    
    // Get job execution statistics from the last 24 hours
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const logs = await JobLog.find({ createdAt: { $gte: last24Hours } });
    
    const successCount = logs.filter(log => log.status === 'success').length;
    const failureCount = logs.filter(log => log.status === 'failure').length;
    const totalExecutionTime = logs.reduce((sum, log) => sum + log.executionTime, 0);
    
    // In production, send actual email here
    const emailContent = `
      📊 24-Hour Job Execution Summary
      ================================
      Total Jobs Run: ${logs.length}
      Successful: ${successCount}
      Failed: ${failureCount}
      Total Execution Time: ${(totalExecutionTime / 1000).toFixed(2)}s
    `;
    
    console.log('✅ Email summary prepared');
    console.log(emailContent);
    
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', 'Email summary sent', null, executionTime);
  } catch (error) {
    console.error('❌ Send email summary failed:', error.message);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Email send failed', error, executionTime);
  }
}

/**
 * Initialize schedulers for all active tasks from database
 */
async function initializeSchedulers() {
  try {
    console.log('📅 Initializing scheduled jobs...');
    
    const tasks = await Task.find({ isActive: true });
    
    for (const task of tasks) {
      scheduleJob(task);
    }
    
    console.log(`✅ ${tasks.length} scheduled jobs initialized`);
  } catch (error) {
    console.error('❌ Error initializing schedulers:', error);
  }
}

/**
 * Schedule a single job
 */
function scheduleJob(task) {
  try {
    // Stop existing job if it exists
    if (activeJobs.has(task._id.toString())) {
      const job = activeJobs.get(task._id.toString());
      job.stop();
    }
    
    // Validate cron expression
    if (!cron.validate(task.cronExpression)) {
      console.error(`❌ Invalid cron expression for task "${task.name}": ${task.cronExpression}`);
      return;
    }
    
    // Schedule the task
    const job = cron.schedule(task.cronExpression, async () => {
      console.log(`⏱️ Executing: ${task.name}`);
      
      // Execute appropriate task based on type
      switch (task.taskType) {
        case 'delete-stale-records':
          await deleteStaleRecords();
          break;
        case 'send-email-summary':
          await sendEmailSummary();
          break;
        default:
          console.log(`⚠️ No implementation for task type: ${task.taskType}`);
      }
      
      // Update lastRun
      try {
        await Task.findByIdAndUpdate(task._id, { lastRun: new Date() });
      } catch (err) {
        console.error('Error updating lastRun:', err);
      }
    });
    
    activeJobs.set(task._id.toString(), job);
    console.log(`✅ Scheduled: ${task.name} (${task.cronExpression})`);
  } catch (error) {
    console.error(`❌ Error scheduling task "${task.name}":`, error);
  }
}

/**
 * Stop a scheduled job
 */
function stopJob(taskId) {
  const jobId = taskId.toString();
  if (activeJobs.has(jobId)) {
    const job = activeJobs.get(jobId);
    job.stop();
    activeJobs.delete(jobId);
    console.log(`⏹️ Stopped job: ${taskId}`);
    return true;
  }
  return false;
}

/**
 * Restart all jobs
 */
async function restartAllJobs() {
  console.log('🔄 Restarting all scheduled jobs...');
  
  // Stop all active jobs
  activeJobs.forEach(job => job.stop());
  activeJobs.clear();
  
  // Reinitialize
  await initializeSchedulers();
}

/**
 * Manually trigger a task
 */
async function triggerTask(taskId) {
  try {
    const task = await Task.findById(taskId);
    if (!task) {
      return { success: false, message: 'Task not found' };
    }
    
    console.log(`🚀 Manually triggered: ${task.name}`);
    
    switch (task.taskType) {
      case 'delete-stale-records':
        await deleteStaleRecords();
        break;
      case 'send-email-summary':
        await sendEmailSummary();
        break;
      default:
        return { success: false, message: 'Unknown task type' };
    }
    
    // Update lastRun
    await Task.findByIdAndUpdate(taskId, { lastRun: new Date() });
    
    return { success: true, message: `Task "${task.name}" executed successfully` };
  } catch (error) {
    console.error('❌ Error triggering task:', error);
    return { success: false, message: error.message };
  }
}

/**
 * Get all active job statuses
 */
function getActiveJobs() {
  const jobs = [];
  activeJobs.forEach((job, taskId) => {
    jobs.push({
      taskId,
      running: job.status === 1, // 1 = running, 0 = stopped
    });
  });
  return jobs;
}

module.exports = {
  initializeSchedulers,
  scheduleJob,
  stopJob,
  restartAllJobs,
  triggerTask,
  getActiveJobs,
};
