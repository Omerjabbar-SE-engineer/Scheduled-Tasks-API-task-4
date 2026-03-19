// backend/jobs/examples.js
// Examples of custom task implementations you can add to scheduler.js

/**
 * Example 1: Send Daily Email Report
 * Runs daily at 9 AM
 */
async function sendDailyEmailReport() {
  const startTime = Date.now();
  const taskName = 'Daily Email Report';
  const taskId = 'email-daily-report';

  try {
    console.log('📧 Sending daily email report...');
    
    // Get statistics
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const logs = await JobLog.find({ createdAt: { $gte: last24Hours } });
    
    const stats = {
      total: logs.length,
      successful: logs.filter(l => l.status === 'success').length,
      failed: logs.filter(l => l.status === 'failure').length,
      avgTime: logs.reduce((sum, l) => sum + l.executionTime, 0) / logs.length,
    };

    // In production: send email here
    // await sendEmail('admin@example.com', 'Daily Job Report', stats);
    
    console.log('✅ Email report sent', stats);
    await logJob(taskId, taskName, 'success', 'Email sent successfully', null, Date.now() - startTime);
  } catch (error) {
    console.error('❌ Failed to send email:', error);
    await logJob(taskId, taskName, 'failure', 'Email send failed', error, Date.now() - startTime);
  }
}

/**
 * Example 2: Database Backup
 * Runs weekly on Sunday at 2 AM
 */
async function weeklyDatabaseBackup() {
  const startTime = Date.now();
  const taskName = 'Weekly Database Backup';
  const taskId = 'db-backup-weekly';

  try {
    console.log('💾 Creating database backup...');
    
    // Example: Create backup
    const timestamp = new Date().toISOString();
    // const backupPath = `./backups/db-${timestamp}.json`;
    // await createDatabaseBackup(backupPath);
    
    console.log('✅ Backup created successfully');
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', `Database backup created`, null, executionTime);
  } catch (error) {
    console.error('❌ Backup failed:', error);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Backup creation failed', error, executionTime);
  }
}

/**
 * Example 3: Cache Invalidation
 * Runs every 30 minutes
 */
async function invalidateCache() {
  const startTime = Date.now();
  const taskName = 'Cache Invalidation';
  const taskId = 'cache-invalidate';

  try {
    console.log('🗑️ Invalidating cache...');
    
    // Example: Clear cache
    // await redis.flushAll();
    // const cacheSize = await redis.dbsize();
    
    console.log('✅ Cache invalidated');
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', 'Cache cleared successfully', null, executionTime);
  } catch (error) {
    console.error('❌ Cache invalidation failed:', error);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Cache invalidation failed', error, executionTime);
  }
}

/**
 * Example 4: API Health Check
 * Runs every 5 minutes
 */
async function healthCheckExternalAPI() {
  const startTime = Date.now();
  const taskName = 'External API Health Check';
  const taskId = 'api-health-check';

  try {
    console.log('🏥 Running health check...');
    
    // Example: Check API health
    const response = await fetch('https://api.example.com/health');
    const isHealthy = response.ok;
    
    if (!isHealthy) {
      throw new Error('API health check failed: ' + response.statusText);
    }
    
    console.log('✅ API is healthy');
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', 'API health check passed', null, executionTime);
  } catch (error) {
    console.error('❌ Health check failed:', error);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Health check failed', error, executionTime);
  }
}

/**
 * Example 5: Generate Analytics Report
 * Runs daily at 12 AM (midnight)
 */
async function generateAnalyticsReport() {
  const startTime = Date.now();
  const taskName = 'Generate Analytics Report';
  const taskId = 'analytics-report';

  try {
    console.log('📊 Generating analytics report...');
    
    // Get all tasks with stats
    const tasks = await Task.find();
    const report = tasks.map(task => {
      const taskLogs = JobLog.find({ taskId: task._id }).limit(100);
      return {
        name: task.name,
        totalRuns: taskLogs.length,
        successRate: (taskLogs.filter(l => l.status === 'success').length / taskLogs.length * 100).toFixed(2),
      };
    });

    console.log('✅ Analytics report generated:', report);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', 'Report generated', null, executionTime);
  } catch (error) {
    console.error('❌ Report generation failed:', error);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Report generation failed', error, executionTime);
  }
}

/**
 * Example 6: Sync External Data
 * Runs every 6 hours
 */
async function syncExternalDataSource() {
  const startTime = Date.now();
  const taskName = 'Sync External Data';
  const taskId = 'data-sync';

  try {
    console.log('🔄 Syncing external data...');
    
    // Example: Fetch and sync data
    // const externalData = await fetch('https://api.example.com/data');
    // const records = await externalData.json();
    // const result = await syncToDatabase(records);
    
    console.log('✅ Data sync completed');
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', 'Data synchronized', null, executionTime);
  } catch (error) {
    console.error('❌ Data sync failed:', error);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Data sync failed', error, executionTime);
  }
}

/**
 * Example 7: Notify Users of Expiring Services
 * Runs daily at 8 AM
 */
async function notifyExpiringServices() {
  const startTime = Date.now();
  const taskName = 'Notify Expiring Services';
  const taskId = 'notify-expiring';

  try {
    console.log('📬 Sending expiration notifications...');
    
    // Example: Check for expiring services
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // const expiringServices = await Service.find({ expiryDate: { $lte: tomorrow } });
    // for (const service of expiringServices) {
    //   await sendNotification(service.userId, 'Your service expires tomorrow');
    // }
    
    console.log('✅ Notifications sent');
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'success', 'Notifications sent', null, executionTime);
  } catch (error) {
    console.error('❌ Notification failed:', error);
    const executionTime = Date.now() - startTime;
    await logJob(taskId, taskName, 'failure', 'Notification failed', error, executionTime);
  }
}

// ==================== USAGE ====================
// To add these to scheduler.js, follow these steps:
//
// 1. Copy the function you want to use
// 2. Add it to backend/jobs/scheduler.js
// 3. Add a case in the switch statement of scheduleJob():
//
//    case 'send-daily-email':
//      await sendDailyEmailReport();
//      break;
//    case 'db-backup':
//      await weeklyDatabaseBackup();
//      break;
//    // ... etc
//
// 4. Create the task via API or UI with matching taskType
//
// Example API call:
// POST /api/tasks
// {
//   "name": "Daily Email Report",
//   "cronExpression": "0 9 * * *",
//   "taskType": "send-daily-email",
//   "description": "Send daily statistics report"
// }

module.exports = {
  sendDailyEmailReport,
  weeklyDatabaseBackup,
  invalidateCache,
  healthCheckExternalAPI,
  generateAnalyticsReport,
  syncExternalDataSource,
  notifyExpiringServices,
};
