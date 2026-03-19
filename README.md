# Scheduled Task Manager

A web application that automatically runs tasks on a schedule using cron expressions.

## 🚀 Features

- **Task Scheduling**: Create tasks that run automatically at specified times
- **Web Dashboard**: Modern React interface to manage tasks
- **Real-time Monitoring**: View execution logs and statistics
- **Multiple Task Types**: Built-in tasks for common operations
- **REST API**: Full API for integration with other systems

## 🛠️ Tech Stack

- **Frontend**: React 19 + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Scheduling**: node-cron

## 📋 Task Types

- **Delete Stale Records**: Clean up old database entries
- **Send Email Summary**: Generate and send reports
- **Custom**: Your own custom tasks

## 🕐 Common Cron Expressions

| Schedule | Expression |
|----------|------------|
| Every minute | `* * * * *` |
| Every hour | `0 * * * *` |
| Daily at midnight | `0 0 * * *` |
| Daily at 9 AM | `0 9 * * *` |
| Every Monday | `0 0 * * 1` |
| Monthly 1st | `0 0 1 * *` |

## 🚀 Quick Start

### Prerequisites
- Node.js installed
- MongoDB installed

### Setup
```bash
# Start MongoDB
mongod

# Backend setup
cd backend
npm install
echo "MONGO_URI=mongodb://localhost:27017/schedule-tasks" > .env
echo "PORT=5000" >> .env
npm start

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Access
- **Dashboard**: http://localhost:5173
- **API**: http://localhost:5000/api

## 📖 Usage

1. Open http://localhost:5173
2. Click "➕ Create Task"
3. Fill in task details
4. Set cron schedule
5. Click "✅ Create Task"
6. Monitor execution in "📊 Execution Logs"

## 📊 Dashboard Tabs

- **📋 Tasks**: View and manage scheduled tasks
- **➕ Create Task**: Add new scheduled tasks
- **📊 Execution Logs**: View task execution history
- **📈 Statistics**: Real-time performance metrics

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create new task |
| GET | `/api/tasks/:id` | Get task details |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/logs` | Get execution logs |
| POST | `/api/jobs/trigger/:taskId` | Trigger task manually |

## 📁 Project Structure

```
schedule-task-api/
├── backend/              # Node.js API server
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── jobs/            # Task scheduler
│   └── server.js        # Main server
├── frontend/            # React dashboard
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.jsx      # Main app
│   │   └── App.css      # Styling
│   └── package.json
└── README.md
```

## 🎯 Example Tasks

### Database Cleanup
```
Name: Clean Old Logs
Type: Delete Stale Records
Schedule: 0 2 * * *  (daily at 2 AM)
```

### Daily Reports
```
Name: Send Report
Type: Send Email Summary
Schedule: 0 9 * * *  (daily at 9 AM)
```

## 🔄 Task Actions

- **🚀 Trigger Now**: Run task immediately
- **⏸️ Pause/Resume**: Stop/start automatic execution
- **✏️ Edit**: Modify task settings
- **🗑️ Delete**: Remove task

## 📈 Monitoring

- **Success Rate**: Percentage of successful executions
- **Execution Time**: Average time tasks take to run
- **Total Runs**: Number of times tasks have executed
- **Status**: Success, failure, or running

## 🐛 Troubleshooting

### Backend won't start
- Ensure MongoDB is running (`mongod`)
- Check `.env` file has correct MONGO_URI

### Tasks not executing
- Verify task is "Active" (not paused)
- Check cron expression is valid
- Try "🔄 Restart All Jobs" button

### Frontend not loading
- Ensure backend is running on port 5000
- Check Vite dev server is running (`npm run dev`)

## 📝 License

This project is open source and available under the MIT License.