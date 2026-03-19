const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    cronExpression: {
      type: String,
      required: true,
      example: '0 0 * * *', // Daily at midnight
    },
    taskType: {
      type: String,
      enum: ['delete-stale-records', 'send-email-summary', 'cleanup', 'custom'],
      default: 'custom',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastRun: {
      type: Date,
      default: null,
    },
    nextRun: {
      type: Date,
      default: null,
    },
    retryAttempts: {
      type: Number,
      default: 3,
    },
    timeout: {
      type: Number,
      default: 30000, // 30 seconds in ms
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
