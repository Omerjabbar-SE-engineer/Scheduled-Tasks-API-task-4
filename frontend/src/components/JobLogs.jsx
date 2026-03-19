import { useState, useEffect } from 'react';

export default function JobLogs({ refreshTrigger }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLogs();
  }, [refreshTrigger, page]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/logs?page=${page}&limit=10`);
      const data = await response.json();
      if (data.success) {
        setLogs(data.data);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = async (logId) => {
    if (!confirm('Delete this log entry?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/logs/${logId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (data.success) {
        alert('✅ Log deleted');
        fetchLogs();
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.status === filter);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'success': return '✅';
      case 'failure': return '❌';
      case 'running': return '⏳';
      default: return '⭕';
    }
  };

  if (loading && logs.length === 0) {
    return <div className="loading">Loading logs...</div>;
  }

  return (
    <div className="job-logs">
      <div className="logs-header">
        <h2>Execution Logs</h2>
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => { setFilter('all'); setPage(1); }}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === 'success' ? 'active' : ''}`}
            onClick={() => { setFilter('success'); setPage(1); }}
          >
            ✅ Success
          </button>
          <button 
            className={`filter-btn ${filter === 'failure' ? 'active' : ''}`}
            onClick={() => { setFilter('failure'); setPage(1); }}
          >
            ❌ Failed
          </button>
          <button 
            className={`filter-btn ${filter === 'running' ? 'active' : ''}`}
            onClick={() => { setFilter('running'); setPage(1); }}
          >
            ⏳ Running
          </button>
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="empty-state">
          <p>No logs found</p>
        </div>
      ) : (
        <>
          <div className="logs-list">
            {filteredLogs.map(log => (
              <div key={log._id} className={`log-entry ${log.status}`}>
                <div className="log-header">
                  <div className="log-title">
                    <span className="status-icon">{getStatusIcon(log.status)}</span>
                    <strong>{log.taskName}</strong>
                  </div>
                  <span className="log-time">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="log-details">
                  <div className="detail-row">
                    <span className="label">Status:</span>
                    <span className={`status-value ${log.status}`}>{log.status}</span>
                  </div>
                  {log.message && (
                    <div className="detail-row">
                      <span className="label">Message:</span>
                      <span>{log.message}</span>
                    </div>
                  )}
                  {log.error && (
                    <div className="detail-row error">
                      <span className="label">Error:</span>
                      <pre>{log.error}</pre>
                    </div>
                  )}
                  <div className="detail-row">
                    <span className="label">Execution Time:</span>
                    <span>{log.executionTime}ms</span>
                  </div>
                  {log.retryCount > 0 && (
                    <div className="detail-row">
                      <span className="label">Retries:</span>
                      <span>{log.retryCount}</span>
                    </div>
                  )}
                </div>

                <button
                  className="btn-delete-log"
                  onClick={() => handleDeleteLog(log._id)}
                  title="Delete this log"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                ← Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                disabled={page === pagination.pages}
                onClick={() => setPage(page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
