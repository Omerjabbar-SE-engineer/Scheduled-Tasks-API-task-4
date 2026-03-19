export default function Statistics({ stats }) {
  return (
    <div className="statistics-container">
      <div className="stat-card success">
        <div className="stat-value">{stats.successfulRuns}</div>
        <div className="stat-label">Successful Runs</div>
      </div>
      
      <div className="stat-card failure">
        <div className="stat-value">{stats.failedRuns}</div>
        <div className="stat-label">Failed Runs</div>
      </div>
      
      <div className="stat-card total">
        <div className="stat-value">{stats.totalRuns}</div>
        <div className="stat-label">Total Runs</div>
      </div>
      
      <div className="stat-card rate">
        <div className="stat-value">{stats.successRate}%</div>
        <div className="stat-label">Success Rate</div>
      </div>
      
      <div className="stat-card speed">
        <div className="stat-value">{Math.round(stats.averageExecutionTime)}ms</div>
        <div className="stat-label">Avg. Execution Time</div>
      </div>

      <div className="stat-info">
        <small>{stats.period} • Last updated: {new Date().toLocaleTimeString()}</small>
      </div>
    </div>
  );
}
