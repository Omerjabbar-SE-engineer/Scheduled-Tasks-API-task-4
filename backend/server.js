// backend/server.js

// 1️⃣ Import modules
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Load .env variables

const scheduler = require('./jobs/scheduler');
const jobRoutes = require('./routes/jobs');

// 2️⃣ Initialize Express app
const app = express();

// 3️⃣ Middleware
app.use(cors());
app.use(express.json()); // To parse JSON requests

// 4️⃣ MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB connected");
    // Initialize scheduled jobs after database connection
    await scheduler.initializeSchedulers();
  })
  .catch(err => console.error("❌ MongoDB connection error:", err));

// 5️⃣ Routes
app.use('/api', jobRoutes);

// 6️⃣ Test route
app.get('/', (req, res) => {
  res.json({ 
    message: "Scheduled Task API is running!",
    endpoints: {
      tasks: "/api/tasks",
      logs: "/api/logs",
      stats: "/api/stats/summary",
      activeJobs: "/api/jobs/active"
    }
  });
});

// 7️⃣ Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// 8️⃣ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API Base URL: http://localhost:${PORT}/api`);
});