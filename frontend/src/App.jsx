import { useState, useEffect } from 'react';
import './App.css';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import JobLogs from './components/JobLogs';
import Statistics from './components/Statistics';

function App() {
  const [activeTab, setActiveTab] = useState('tasks');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch statistics on component mount and periodically
  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/stats/summary');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleTaskCreated = () => {
    setRefreshTrigger(prev => prev + 1);
    fetchStats();
  };

  const handleRestartJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/jobs/restart', {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        alert('✅ All jobs restarted successfully!');
        setRefreshTrigger(prev => prev + 1);
      } else {
        alert('❌ Error restarting jobs');
      }
    } catch (error) {
      alert('Error restarting jobs: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>⏱️ Scheduled Task Manager</h1>
          <p className="subtitle">Manage and monitor your automated jobs</p>
        </div>
        <button 
          className="restart-btn"
          onClick={handleRestartJobs}
          disabled={loading}
        >
          {loading ? 'Restarting...' : '🔄 Restart All Jobs'}
        </button>
      </header>

      {stats && <Statistics stats={stats} />}

      <div className="tabs-container">
        <button
          className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          📋 Tasks
        </button>
        <button
          className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
          onClick={() => setActiveTab('create')}
        >
          ➕ Create Task
        </button>
        <button
          className={`tab-btn ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          📊 Execution Logs
        </button>
      </div>

      <main className="app-main">
        {activeTab === 'tasks' && (
          <TaskList 
            refreshTrigger={refreshTrigger}
            onTaskUpdated={handleTaskCreated}
          />
        )}
        
        {activeTab === 'create' && (
          <TaskForm onTaskCreated={handleTaskCreated} />
        )}
        
        {activeTab === 'logs' && (
          <JobLogs refreshTrigger={refreshTrigger} />
        )}
      </main>

      <footer className="app-footer">
        <p>© 2026 Scheduled Task Manager | Powered by Node.js + React + MongoDB</p>
      </footer>
    </div>
  );
}

export default App;
