import { useState, useEffect } from 'react';
import { Play, Square, RotateCcw, Download, Terminal, AlertTriangle } from 'lucide-react';
import { executeQuery } from '../utils/api';

export function QueryEditor({ selectedTable }) {
  const [query, setQuery] = useState(
    '-- Select a table or write your query here\nSELECT * FROM DEMO.DEMO.STOCK LIMIT 10;'
  );
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedTable) {
      setQuery(`SELECT * FROM DEMO.${selectedTable.schema}.${selectedTable.name} LIMIT 100;`);
    }
  }, [selectedTable]);

  const handleRun = async () => {
    setIsRunning(true);
    setResults(null);
    setError(null);

    try {
      const data = await executeQuery(query);
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  };

  const handleExport = () => {
    if (!results) return;
    const header = results.columns.join(',');
    const rows = results.rows.map(r => r.map(c => c === null ? '' : `"${String(c).replace(/"/g, '""')}"`).join(','));
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `query-results-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dj-query-editor">
      <div className="dj-control-title">
        <Terminal size={16} />
        Query Console
      </div>

      <textarea
        className="dj-query-input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Enter your SQL query..."
        spellCheck={false}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            handleRun();
          }
        }}
      />

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          className="dj-button dj-button-success"
          onClick={handleRun}
          disabled={isRunning}
        >
          {isRunning ? (
            <>
              <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>&#x27F3;</span>
              Running...
            </>
          ) : (
            <>
              <Play size={14} style={{ marginRight: '4px' }} />
              Execute
            </>
          )}
        </button>
        <button className="dj-button dj-button-outline" onClick={() => { setResults(null); setError(null); }}>
          <Square size={14} style={{ marginRight: '4px' }} />
          Clear
        </button>
        <button className="dj-button dj-button-outline" onClick={() => setQuery(query.replace(/\s+/g, ' ').trim())}>
          <RotateCcw size={14} style={{ marginRight: '4px' }} />
          Format
        </button>
        <button className="dj-button dj-button-outline" style={{ marginLeft: 'auto' }} onClick={handleExport} disabled={!results}>
          <Download size={14} style={{ marginRight: '4px' }} />
          Export
        </button>
      </div>

      {error && (
        <div style={{
          padding: '1rem',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid var(--dj-accent-red)',
          borderRadius: '8px',
          marginBottom: '1rem',
          fontSize: '0.75rem',
          color: 'var(--dj-accent-red)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.5rem',
        }}>
          <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {results && (
        <div className="dj-results dj-scrollbar">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '0.75rem',
            fontSize: '0.75rem',
            color: 'var(--dj-text-secondary)'
          }}>
            <span>{results.rowCount} rows returned</span>
            <span>Execution time: {results.duration}</span>
          </div>
          <table className="dj-results-table">
            <thead>
              <tr>
                {results.columns.map(col => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ color: cell === null ? 'var(--dj-text-muted)' : undefined }}>
                      {cell === null ? 'NULL' : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
