import { useState } from 'react';

const TASK_TYPES = [
  { value: 'delete-stale-records', label: 'Delete Stale Records' },
  { value: 'send-email-summary', label: 'Send Email Summary' },
  { value: 'cleanup', label: 'Cleanup' },
  { value: 'custom', label: 'Custom' },
];

const CRON_EXAMPLES = [
  { label: 'Every minute', value: '* * * * *' },
  { label: 'Every 5 minutes', value: '*/5 * * * *' },
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Daily at midnight', value: '0 0 * * *' },
  { label: 'Daily at 9 AM', value: '0 9 * * *' },
  { label: 'Weekly (Monday 8 AM)', value: '0 8 * * 1' },
  { label: 'Monthly (1st at midnight)', value: '0 0 1 * *' },
];

export default function TaskForm({ onTaskCreated }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    cronExpression: '0 0 * * *',
    taskType: 'delete-stale-records',
    timeout: 30000,
    retryAttempts: 3,
  });
  const [loading, setLoading] = useState(false);
  const [showCronHelp, setShowCronHelp] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === 'timeout' || name === 'retryAttempts' ? parseInt(value) : value,
    });
  };

  const handleCronSelect = (cronExpr) => {
    setForm({ ...form, cronExpression: cronExpr });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.name.trim()) {
      alert('⚠️ Please enter a task name');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      
      if (data.success) {
        alert('✅ Task created successfully!');
        setForm({
          name: '',
          description: '',
          cronExpression: '0 0 * * *',
          taskType: 'delete-stale-records',
          timeout: 30000,
          retryAttempts: 3,
        });
        onTaskCreated();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      alert('Error creating task: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="task-form-container">
      <form className="task-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h2>Create New Scheduled Task</h2>
          
          <div className="form-group">
            <label htmlFor="name">Task Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., Daily Cleanup"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what this task does..."
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="taskType">Task Type *</label>
              <select
                id="taskType"
                name="taskType"
                value={form.taskType}
                onChange={handleChange}
              >
                {TASK_TYPES.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="cronExpression">
                Cron Expression *
                <button
                  type="button"
                  className="help-btn"
                  onClick={() => setShowCronHelp(!showCronHelp)}
                  title="Show cron examples"
                >
                  ?
                </button>
              </label>
              <input
                id="cronExpression"
                type="text"
                name="cronExpression"
                value={form.cronExpression}
                onChange={handleChange}
                placeholder="0 0 * * *"
              />
              <p className="form-hint">Format: minute hour day month weekday</p>
            </div>
          </div>

          {showCronHelp && (
            <div className="cron-examples">
              <h4>Common Cron Expressions</h4>
              <div className="examples-grid">
                {CRON_EXAMPLES.map((example, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="example-btn"
                    onClick={() => handleCronSelect(example.value)}
                  >
                    <span className="example-label">{example.label}</span>
                    <code>{example.value}</code>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="timeout">Timeout (ms)</label>
              <input
                id="timeout"
                type="number"
                name="timeout"
                value={form.timeout}
                onChange={handleChange}
                min="1000"
                step="1000"
              />
              <p className="form-hint">Max execution time in milliseconds</p>
            </div>

            <div className="form-group">
              <label htmlFor="retryAttempts">Retry Attempts</label>
              <input
                id="retryAttempts"
                type="number"
                name="retryAttempts"
                value={form.retryAttempts}
                onChange={handleChange}
                min="0"
                max="10"
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-submit"
            disabled={loading}
          >
            {loading ? '⏳ Creating...' : '✅ Create Task'}
          </button>
        </div>
      </form>

      <div className="form-info">
        <h3>📚 About Cron Expressions</h3>
        <p>Cron expressions have 5 fields:</p>
        <code>minute (0-59) hour (0-23) day (1-31) month (1-12) weekday (0-7)</code>
        <ul>
          <li><strong>*</strong> means any value</li>
          <li><strong>*/5</strong> means every 5 (step value)</li>
          <li><strong>0-5</strong> means range from 0 to 5</li>
          <li><strong>1,3,5</strong> means specific values</li>
        </ul>
      </div>
    </div>
  );
}
