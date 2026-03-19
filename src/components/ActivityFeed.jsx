import { useState, useEffect } from 'react';
import { Activity, ArrowUpRight, ArrowDownRight, Clock, Loader } from 'lucide-react';
import { recentActivity as defaultActivity } from '../data/demoDatabase';
import { fetchActivity } from '../utils/api';

export function ActivityFeed() {
  const [activity, setActivity] = useState(defaultActivity);
  const [loading, setLoading] = useState(true);

  const loadActivity = async () => {
    try {
      const data = await fetchActivity();
      if (data && data.length > 0) {
        setActivity(data);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
    const interval = setInterval(loadActivity, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dj-activity-feed">
      <div className="dj-control-title">
        <Activity size={16} />
        Live Activity
        {loading && <Loader size={12} style={{ animation: 'spin 1s linear infinite', marginLeft: 'auto' }} />}
      </div>

      <div className="dj-scrollbar" style={{ maxHeight: '300px' }}>
        {activity.map((item, i) => (
          <div key={i} className="dj-activity-item">
            <Clock size={12} color="var(--dj-text-muted)" />
            <span className="dj-activity-time">{item.time}</span>
            <span className={`dj-activity-action ${item.action.toLowerCase()}`}>
              {item.action}
            </span>
            <span className="dj-activity-table">{item.table}</span>
            <span className="dj-activity-rows">
              {item.action === 'INSERT' || item.action === 'SELECT' ? (
                <ArrowUpRight size={12} color="var(--dj-accent-green)" />
              ) : item.action === 'DELETE' ? (
                <ArrowDownRight size={12} color="var(--dj-accent-red)" />
              ) : null}
              {item.rows.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MetricsPanel({ metrics }) {
  const formatRows = (n) => {
    if (!n) return '0';
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return String(n);
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(6, 1fr)', 
      gap: '0.5rem',
      marginBottom: '1rem'
    }}>
      <div className="dj-metric-card">
        <div className="dj-metric-value">{metrics.totalTables}</div>
        <div className="dj-metric-label">Tables</div>
      </div>
      <div className="dj-metric-card">
        <div className="dj-metric-value">{metrics.totalViews}</div>
        <div className="dj-metric-label">Views</div>
      </div>
      <div className="dj-metric-card">
        <div className="dj-metric-value">{metrics.schemasCount}</div>
        <div className="dj-metric-label">Schemas</div>
      </div>
      <div className="dj-metric-card">
        <div className="dj-metric-value">{formatRows(metrics.totalRows)}</div>
        <div className="dj-metric-label">Total Rows</div>
      </div>
      <div className="dj-metric-card">
        <div className="dj-metric-value">{metrics.totalStorage}</div>
        <div className="dj-metric-label">Storage</div>
      </div>
      <div className="dj-metric-card">
        <div className="dj-metric-value">99.9%</div>
        <div className="dj-metric-label">Uptime</div>
      </div>
    </div>
  );
}
