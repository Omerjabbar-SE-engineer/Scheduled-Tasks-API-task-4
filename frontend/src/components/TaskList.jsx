import { useState, useEffect } from 'react';

export default function TaskList({ refreshTrigger, onTaskUpdated }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchTasks();
  }, [refreshTrigger]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/tasks');
      const data = await response.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task._id);
    setEditForm(task);
  };

  const handleSaveEdit = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editForm.name,
          description: editForm.description,
          cronExpression: editForm.cronExpression,
          isActive: editForm.isActive,
          timeout: editForm.timeout,
          retryAttempts: editForm.retryAttempts,
        }),
      });
      const data = await response.json();
      if (data.success) {
        alert('✅ Task updated');
        setEditingId(null);
        fetchTasks();
        onTaskUpdated();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleDelete = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (data.success) {
        alert('✅ Task deleted');
        fetchTasks();
        onTaskUpdated();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleToggleActive = async (task) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !task.isActive }),
      });
      const data = await response.json();
      if (data.success) {
        fetchTasks();
        onTaskUpdated();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleTrigger = async (taskId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/jobs/trigger/${taskId}`, {
        method: 'POST',
      });
      const data = await response.json();
      alert(data.message);
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  if (loading && tasks.length === 0) {
    return <div className="loading">Loading tasks...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>No tasks scheduled yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map(task => (
        <div key={task._id} className={`task-card ${task.isActive ? 'active' : 'inactive'}`}>
          {editingId === task._id ? (
            <div className="task-edit-form">
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                placeholder="Task name"
              />
              <textarea
                value={editForm.description}
                onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                placeholder="Description"
              />
              <input
                type="text"
                value={editForm.cronExpression}
                onChange={(e) => setEditForm({...editForm, cronExpression: e.target.value})}
                placeholder="Cron expression"
              />
              <div className="edit-actions">
                <button className="btn-save" onClick={handleSaveEdit}>Save</button>
                <button className="btn-cancel" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <div className="task-header">
                <div>
                  <h3>{task.name}</h3>
                  <p className="task-type">{task.taskType}</p>
                </div>
                <span className={`status-badge ${task.isActive ? 'active' : 'inactive'}`}>
                  {task.isActive ? '✓ Active' : '○ Inactive'}
                </span>
              </div>

              <p className="task-description">{task.description}</p>

              <div className="task-details">
                <div className="detail-item">
                  <span className="label">Cron Expression:</span>
                  <code>{task.cronExpression}</code>
                </div>
                <div className="detail-item">
                  <span className="label">Last Run:</span>
                  <span>{task.lastRun ? new Date(task.lastRun).toLocaleString() : 'Never'}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Timeout:</span>
                  <span>{task.timeout}ms</span>
                </div>
                <div className="detail-item">
                  <span className="label">Retries:</span>
                  <span>{task.retryAttempts}</span>
                </div>
              </div>

              <div className="task-actions">
                <button 
                  className="btn-primary"
                  onClick={() => handleToggleActive(task)}
                >
                  {task.isActive ? '⏸ Pause' : '▶ Resume'}
                </button>
                <button 
                  className="btn-success"
                  onClick={() => handleTrigger(task._id)}
                >
                  🚀 Trigger Now
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => handleEdit(task)}
                >
                  ✏️ Edit
                </button>
                <button 
                  className="btn-danger"
                  onClick={() => handleDelete(task._id)}
                >
                  🗑️ Delete
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
