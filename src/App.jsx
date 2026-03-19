import { useState, useEffect } from 'react';
import { Snowflake, RefreshCw, Settings, CheckCircle2, Download } from 'lucide-react';
import { Turntable, Mixer } from './components/DJControls';
import { SchemaExplorer } from './components/SchemaExplorer';
import { ValidationPanel, TestSuitePanel } from './components/ValidationPanel';
import { QueryEditor } from './components/QueryEditor';
import { ActivityFeed, MetricsPanel } from './components/ActivityFeed';
import { DocumentationPanel } from './components/DocumentationPanel';
import { TableInspector } from './components/TableInspector';
import { StorageChart, TableDistributionChart, ActivityChart, RowCountChart } from './components/Charts';
import { schemas as defaultSchemas, tables as defaultTables, databaseMetrics as defaultMetrics } from './data/demoDatabase';
import { useDataValidation } from './hooks/useDJDeck';
import { fetchSchemas, fetchTables, fetchMetrics } from './utils/api';
import { logger, LogCategories } from './utils/logger';
import './styles/djdeck.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('monitor');
  const [schemas, setSchemas] = useState(defaultSchemas);
  const [tables, setTables] = useState(defaultTables);
  const [dbMetrics, setDbMetrics] = useState(defaultMetrics);
  const [isLive, setIsLive] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    logger.info(LogCategories.APP, 'DJ Data Deck initialized, loading live data...');
    loadLiveData();
  }, []);

  const loadLiveData = async () => {
    try {
      const [liveSchemas, liveTables, liveMetrics] = await Promise.all([
        fetchSchemas(),
        fetchTables(),
        fetchMetrics(),
      ]);
      setSchemas(liveSchemas);
      setTables(liveTables);
      setDbMetrics(liveMetrics);
      setIsLive(true);
      setLoadError(null);
      logger.info(LogCategories.APP, 'Live data loaded', {
        schemas: liveSchemas.length,
        tables: liveTables.length,
      });
    } catch (err) {
      logger.warn(LogCategories.APP, 'Failed to load live data, using defaults', { error: err.message });
      setLoadError(err.message);
      setIsLive(false);
    }
  };

  const [selectedSchema, setSelectedSchema] = useState('ALL');
  const [selectedTable, setSelectedTable] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [vuLevels, setVuLevels] = useState([5, 6]);
  const { validationResults, runValidation, runAllValidations } = useDataValidation();

  const [faders, setFaders] = useState([
    { label: 'CPU', value: 45 },
    { label: 'MEM', value: 62 },
    { label: 'I/O', value: 38 },
    { label: 'NET', value: 55 }
  ]);

  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setVuLevels([
        Math.floor(Math.random() * 4) + 4,
        Math.floor(Math.random() * 4) + 4
      ]);
      setFaders(prev => prev.map(f => ({
        ...f,
        value: Math.min(100, Math.max(20, f.value + (Math.random() - 0.5) * 10))
      })));
    }, 200);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTabChange = (tabId) => {
    logger.info(LogCategories.UI, 'Tab changed', { from: activeTab, to: tabId });
    setActiveTab(tabId);
  };

  const handleSchemaChange = (schema) => {
    logger.info(LogCategories.SCHEMA, 'Schema selected', { schema });
    setSelectedSchema(schema);
  };

  const handleTableSelect = (table) => {
    logger.info(LogCategories.TABLE, 'Table selected', { 
      name: table?.name, 
      schema: table?.schema,
      rows: table?.rowCount 
    });
    setSelectedTable(table);
  };

  const formatRows = (n) => {
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return String(n);
  };

  const totalRows = dbMetrics.totalRows || 0;

  const tabs = [
    { id: 'monitor', label: 'Monitor', icon: '\u{1F4CA}' },
    { id: 'explore', label: 'Explore', icon: '\u{1F50D}' },
    { id: 'validate', label: 'Validate', icon: '\u2705' },
    { id: 'inspect', label: 'Inspect', icon: '\u{1F52C}' },
    { id: 'test', label: 'Test', icon: '\u{1F9EA}' },
    { id: 'document', label: 'Document', icon: '\u{1F4DD}' },
    { id: 'query', label: 'Query', icon: '\u26A1' }
  ];

  return (
    <div className="dj-deck">
      <header className="dj-header">
        <div className="dj-logo">
          <div className="dj-logo-icon">
            <Snowflake size={28} color="white" />
          </div>
          <div>
            <h1>DJ Data Deck</h1>
            <div style={{ fontSize: '0.75rem', color: 'var(--dj-text-secondary)' }}>
              DEMO Database Control Center
            </div>
          </div>
        </div>

        <div className="dj-stats">
          <div className="dj-stat">
            <div className="dj-stat-value">{dbMetrics.totalTables}</div>
            <div className="dj-stat-label">Tables</div>
          </div>
          <div className="dj-stat">
            <div className="dj-stat-value">{dbMetrics.totalViews}</div>
            <div className="dj-stat-label">Views</div>
          </div>
          <div className="dj-stat">
            <div className="dj-stat-value">{formatRows(totalRows)}</div>
            <div className="dj-stat-label">Rows</div>
          </div>
          <div className="dj-stat">
            <div className="dj-stat-value">{dbMetrics.totalStorage}</div>
            <div className="dj-stat-label">Storage</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button 
            className="dj-button dj-button-outline"
            onClick={() => {
              logger.info(LogCategories.APP, 'Logs exported');
              logger.exportLogs();
            }}
            title="Export Logs"
          >
            <Download size={14} />
          </button>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            background: 'var(--dj-bg-card)',
            borderRadius: '8px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isLive ? '#10b981' : loadError ? '#ef4444' : '#f97316',
              animation: 'pulse-glow 2s ease-in-out infinite'
            }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--dj-text-secondary)' }}>
              {isLive ? 'Live' : loadError ? 'Offline' : 'Connecting...'}
            </span>
          </div>
          <button className="dj-button dj-button-outline" onClick={loadLiveData} title="Refresh Data">
            <RefreshCw size={14} />
          </button>
          <button className="dj-button dj-button-outline">
            <Settings size={14} />
          </button>
        </div>
      </header>

      <div className="dj-main">
        <Turntable 
          title="Schema Deck A" 
          isPlaying={isPlaying} 
          onToggle={() => setIsPlaying(!isPlaying)}
          color="var(--dj-accent-blue)"
        >
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>
              {selectedSchema === 'ALL' ? 'All Schemas' : selectedSchema}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--dj-text-muted)' }}>
              {selectedSchema === 'ALL' 
                ? `${tables.length} objects` 
                : `${tables.filter(t => t.schema === selectedSchema).length} objects`}
            </div>
          </div>
        </Turntable>

        <Mixer faders={faders} vuLevels={vuLevels} />

        <Turntable 
          title="Table Deck B" 
          isPlaying={isPlaying && !!selectedTable} 
          onToggle={() => {}}
          color="var(--dj-accent-purple)"
        >
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>
              {selectedTable?.name || 'Select Table'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--dj-text-muted)' }}>
              {selectedTable 
                ? `${selectedTable.rowCount?.toLocaleString() || 0} rows`
                : 'No table loaded'}
            </div>
          </div>
        </Turntable>
      </div>

      <MetricsPanel metrics={dbMetrics} />

      <div className="dj-nav-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`dj-nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => handleTabChange(tab.id)}
          >
            <span style={{ marginRight: '0.5rem' }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'monitor' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
          <StorageChart tables={tables} />
          <TableDistributionChart tables={tables} />
          <ActivityChart />
          <RowCountChart tables={tables} />
        </div>
      )}

      {activeTab === 'explore' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
          <SchemaExplorer
            schemas={schemas}
            tables={tables}
            selectedSchema={selectedSchema}
            onSchemaChange={handleSchemaChange}
            onTableSelect={handleTableSelect}
          />
          <ActivityFeed />
        </div>
      )}

      {activeTab === 'validate' && (
        <ValidationPanel
          selectedTable={selectedTable}
          validationResults={validationResults}
          onRunValidation={runValidation}
          onRunAllValidations={runAllValidations}
        />
      )}

      {activeTab === 'inspect' && (
        <TableInspector selectedTable={selectedTable} />
      )}

      {activeTab === 'test' && <TestSuitePanel />}

      {activeTab === 'document' && (
        <DocumentationPanel selectedTable={selectedTable} />
      )}

      {activeTab === 'query' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
          <QueryEditor selectedTable={selectedTable} />
          <ActivityFeed />
        </div>
      )}

      <footer style={{
        marginTop: '1rem',
        padding: '1rem 2rem',
        background: 'var(--dj-bg-panel)',
        borderRadius: '12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.75rem',
        color: 'var(--dj-text-muted)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>Database: <strong style={{ color: 'var(--dj-accent-blue)' }}>DEMO</strong></span>
          <span>Account: <strong style={{ color: 'var(--dj-accent-purple)' }}>SFSENORTHAMERICA-TSPANN-AWS1</strong></span>
          <span>Role: <strong style={{ color: 'var(--dj-accent-green)' }}>ACCOUNTADMIN</strong></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={14} color={isLive ? 'var(--dj-accent-green)' : 'var(--dj-accent-orange)'} />
          <span>{isLive ? 'All systems operational - LIVE DATA' : 'Using cached data'}</span>
        </div>
      </footer>
    </div>
  );
}
