const mongoose = require('mongoose');

const jobLogSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    taskName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['success', 'failure', 'running'],
      default: 'running',
    },
    message: {
      type: String,
      trim: true,
    },
    error: {
      type: String,
      trim: true,
      default: null,
    },
    executionTime: {
      type: Number, // milliseconds
      default: 0,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for faster queries
jobLogSchema.index({ taskId: 1, createdAt: -1 });
jobLogSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('JobLog', jobLogSchema);
