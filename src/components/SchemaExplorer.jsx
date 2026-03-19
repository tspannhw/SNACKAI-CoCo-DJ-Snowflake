import { useState } from 'react';
import { Database, Table, Eye, Zap, Search } from 'lucide-react';

export function SchemaExplorer({ schemas, tables, selectedSchema, onSchemaChange, onTableSelect }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTable, setSelectedTable] = useState(null);

  const filteredTables = tables
    .filter(t => selectedSchema === 'ALL' || t.schema === selectedSchema)
    .filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .slice(0, 50);

  const handleTableClick = (table) => {
    setSelectedTable(table.name);
    onTableSelect?.(table);
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatRows = (rows) => {
    if (!rows && rows !== 0) return '-';
    if (rows >= 1000000000) return `${(rows / 1000000000).toFixed(1)}B`;
    if (rows >= 1000000) return `${(rows / 1000000).toFixed(1)}M`;
    if (rows >= 1000) return `${(rows / 1000).toFixed(1)}K`;
    return rows.toString();
  };

  const getBadgeClass = (type) => {
    if (type === 'VIEW') return 'dj-badge-view';
    if (type === 'EVENT TABLE') return 'dj-badge-event';
    return 'dj-badge-table';
  };

  return (
    <div className="dj-control-panel">
      <div className="dj-control-title">
        <Database size={16} />
        Schema Explorer
      </div>

      <div className="dj-schema-selector">
        <button
          className={`dj-schema-chip ${selectedSchema === 'ALL' ? 'active' : ''}`}
          onClick={() => onSchemaChange('ALL')}
        >
          ALL ({tables.length})
        </button>
        {schemas.slice(0, 8).map(s => (
          <button
            key={s.name}
            className={`dj-schema-chip ${selectedSchema === s.name ? 'active' : ''}`}
            onClick={() => onSchemaChange(s.name)}
          >
            {s.name} ({s.tableCount})
          </button>
        ))}
      </div>

      <div style={{ position: 'relative', marginBottom: '1rem' }}>
        <Search size={14} style={{ 
          position: 'absolute', 
          left: '12px', 
          top: '50%', 
          transform: 'translateY(-50%)',
          color: 'var(--dj-text-muted)'
        }} />
        <input
          type="text"
          placeholder="Search tables..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '0.75rem 1rem 0.75rem 2.5rem',
            background: 'var(--dj-bg-dark)',
            border: '1px solid var(--dj-border)',
            borderRadius: '8px',
            color: 'var(--dj-text-primary)',
            fontSize: '0.875rem'
          }}
        />
      </div>

      <div className="dj-table-list dj-scrollbar" style={{ maxHeight: '400px' }}>
        {filteredTables.map((table) => (
          <div
            key={`${table.schema}.${table.name}`}
            className={`dj-table-item ${selectedTable === table.name ? 'selected' : ''}`}
            onClick={() => handleTableClick(table)}
          >
            <div>
              <div className="dj-table-name">
                {table.type === 'VIEW' ? <Eye size={12} style={{ marginRight: '6px', opacity: 0.7 }} /> : 
                 table.type === 'EVENT TABLE' ? <Zap size={12} style={{ marginRight: '6px', opacity: 0.7 }} /> :
                 <Table size={12} style={{ marginRight: '6px', opacity: 0.7 }} />}
                {table.name}
              </div>
              <div style={{ fontSize: '0.625rem', color: 'var(--dj-text-muted)', marginTop: '2px' }}>
                {table.schema}
              </div>
            </div>
            <div className="dj-table-meta">
              <span className={`dj-badge ${getBadgeClass(table.type)}`}>
                {table.type === 'BASE TABLE' ? 'TABLE' : table.type}
              </span>
              <span>{formatRows(table.rowCount)} rows</span>
              <span>{formatBytes(table.bytes)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
