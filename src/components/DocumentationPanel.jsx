import { useState } from 'react';
import { FileText, RefreshCw, Save, Download, Sparkles } from 'lucide-react';
import { describeTable } from '../utils/api';

export function DocumentationPanel({ selectedTable }) {
  const [documentation, setDocumentation] = useState({
    description: '',
    businessPurpose: '',
    dataOwner: '',
    refreshFrequency: '',
    sampleQueries: '',
    columns: [],
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!selectedTable) {
      alert('Please select a table first');
      return;
    }
    
    setIsGenerating(true);
    
    let columns = [];
    try {
      columns = await describeTable(selectedTable.schema, selectedTable.name);
    } catch {
      columns = [];
    }

    const colSummary = columns.length > 0
      ? `Columns (${columns.length}): ${columns.map(c => `${c.name} (${c.type})`).join(', ')}`
      : '';

    setDocumentation({
      description: `The ${selectedTable.name} table contains ${selectedTable.rowCount?.toLocaleString() || 'N/A'} records in the ${selectedTable.schema} schema. ${colSummary}`,
      businessPurpose: `This ${selectedTable.type === 'VIEW' ? 'view' : 'table'} supports analytics and reporting for the ${selectedTable.schema.toLowerCase()} domain. Type: ${selectedTable.type}. Storage: ${selectedTable.bytes ? (selectedTable.bytes / 1024 / 1024).toFixed(1) + ' MB' : 'N/A'}.`,
      dataOwner: 'Data Engineering Team',
      refreshFrequency: selectedTable.type === 'VIEW' ? 'Real-time (computed on query)' : 'Streaming / Near real-time',
      sampleQueries: `-- Row count\nSELECT COUNT(*) FROM DEMO.${selectedTable.schema}.${selectedTable.name};\n\n-- Sample data\nSELECT *\nFROM DEMO.${selectedTable.schema}.${selectedTable.name}\nLIMIT 10;\n\n-- Column profiling\n${columns.slice(0, 3).map(c => `SELECT '${c.name}' as col, COUNT(DISTINCT "${c.name}") as distinct_vals, COUNT(CASE WHEN "${c.name}" IS NULL THEN 1 END) as nulls FROM DEMO.${selectedTable.schema}.${selectedTable.name}`).join('\nUNION ALL\n')};`,
      columns,
    });
    setIsGenerating(false);
  };

  const handleExportMd = () => {
    const md = [
      `# ${selectedTable?.schema || ''}.${selectedTable?.name || 'Table'}`,
      '',
      '## Description',
      documentation.description,
      '',
      '## Business Purpose',
      documentation.businessPurpose,
      '',
      `**Data Owner:** ${documentation.dataOwner}`,
      `**Refresh Frequency:** ${documentation.refreshFrequency}`,
      '',
      documentation.columns.length > 0 ? '## Columns\n' : '',
      documentation.columns.length > 0
        ? '| Name | Type | Nullable |\n|------|------|----------|\n' +
          documentation.columns.map(c => `| ${c.name} | ${c.type} | ${c.nullable ? 'Yes' : 'No'} |`).join('\n')
        : '',
      '',
      '## Sample Queries',
      '```sql',
      documentation.sampleQueries,
      '```',
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTable?.name || 'table'}-docs.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dj-documentation">
      <div className="dj-control-title">
        <FileText size={16} />
        Documentation
        {selectedTable && (
          <span style={{ 
            marginLeft: 'auto', 
            fontSize: '0.75rem', 
            color: 'var(--dj-accent-purple)' 
          }}>
            {selectedTable.schema}.{selectedTable.name}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button 
          className="dj-button dj-button-primary"
          onClick={handleGenerate}
          disabled={!selectedTable || isGenerating}
        >
          {isGenerating ? (
            <>
              <RefreshCw size={14} style={{ marginRight: '4px', animation: 'spin 1s linear infinite' }} />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={14} style={{ marginRight: '4px' }} />
              Generate Docs
            </>
          )}
        </button>
        <button className="dj-button dj-button-outline">
          <Save size={14} style={{ marginRight: '4px' }} />
          Save
        </button>
        <button className="dj-button dj-button-outline" onClick={handleExportMd} disabled={!documentation.description}>
          <Download size={14} style={{ marginRight: '4px' }} />
          Export MD
        </button>
      </div>

      <div className="dj-scrollbar" style={{ maxHeight: '500px' }}>
        <div className="dj-doc-section">
          <h4>Description</h4>
          <textarea
            value={documentation.description}
            onChange={(e) => setDocumentation(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Select a table and click Generate Docs..."
            style={{
              width: '100%',
              minHeight: '80px',
              background: 'var(--dj-bg-dark)',
              border: '1px solid var(--dj-border)',
              borderRadius: '8px',
              padding: '0.75rem',
              color: 'var(--dj-text-primary)',
              fontSize: '0.75rem',
              resize: 'vertical'
            }}
          />
        </div>

        <div className="dj-doc-section">
          <h4>Business Purpose</h4>
          <textarea
            value={documentation.businessPurpose}
            onChange={(e) => setDocumentation(prev => ({ ...prev, businessPurpose: e.target.value }))}
            placeholder="Enter business purpose..."
            style={{
              width: '100%',
              minHeight: '60px',
              background: 'var(--dj-bg-dark)',
              border: '1px solid var(--dj-border)',
              borderRadius: '8px',
              padding: '0.75rem',
              color: 'var(--dj-text-primary)',
              fontSize: '0.75rem',
              resize: 'vertical'
            }}
          />
        </div>

        {documentation.columns.length > 0 && (
          <div className="dj-doc-section">
            <h4>Columns ({documentation.columns.length})</h4>
            <div style={{
              background: 'var(--dj-bg-dark)',
              borderRadius: '8px',
              padding: '0.5rem',
              maxHeight: '200px',
              overflow: 'auto',
            }}>
              <table className="dj-results-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Nullable</th>
                  </tr>
                </thead>
                <tbody>
                  {documentation.columns.map(c => (
                    <tr key={c.name}>
                      <td style={{ color: 'var(--dj-accent-blue)' }}>{c.name}</td>
                      <td>{c.type}</td>
                      <td>{c.nullable ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="dj-doc-section">
            <h4>Data Owner</h4>
            <input
              type="text"
              value={documentation.dataOwner}
              onChange={(e) => setDocumentation(prev => ({ ...prev, dataOwner: e.target.value }))}
              placeholder="Enter data owner..."
              style={{
                width: '100%',
                background: 'var(--dj-bg-dark)',
                border: '1px solid var(--dj-border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--dj-text-primary)',
                fontSize: '0.75rem'
              }}
            />
          </div>
          <div className="dj-doc-section">
            <h4>Refresh Frequency</h4>
            <input
              type="text"
              value={documentation.refreshFrequency}
              onChange={(e) => setDocumentation(prev => ({ ...prev, refreshFrequency: e.target.value }))}
              placeholder="Enter refresh frequency..."
              style={{
                width: '100%',
                background: 'var(--dj-bg-dark)',
                border: '1px solid var(--dj-border)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: 'var(--dj-text-primary)',
                fontSize: '0.75rem'
              }}
            />
          </div>
        </div>

        <div className="dj-doc-section">
          <h4>Sample Queries</h4>
          <textarea
            value={documentation.sampleQueries}
            onChange={(e) => setDocumentation(prev => ({ ...prev, sampleQueries: e.target.value }))}
            placeholder="-- Enter sample SQL queries..."
            style={{
              width: '100%',
              minHeight: '120px',
              background: 'var(--dj-bg-dark)',
              border: '1px solid var(--dj-border)',
              borderRadius: '8px',
              padding: '0.75rem',
              color: 'var(--dj-accent-blue)',
              fontSize: '0.75rem',
              fontFamily: 'monospace',
              resize: 'vertical'
            }}
          />
        </div>
      </div>
    </div>
  );
}
