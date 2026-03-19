import { useState } from 'react';
import { CheckCircle, XCircle, Loader, Shield, Info } from 'lucide-react';
import { dataQualityChecks, testSuites } from '../data/demoDatabase';

export function ValidationPanel({ selectedTable, validationResults, onRunValidation, onRunAllValidations }) {
  const [runningChecks, setRunningChecks] = useState(new Set());

  const handleRunCheck = async (check) => {
    if (!selectedTable) {
      alert('Please select a table first');
      return;
    }
    
    setRunningChecks(prev => new Set([...prev, check.name]));
    await onRunValidation(check.name, selectedTable.name, selectedTable.schema);
    setRunningChecks(prev => {
      const next = new Set(prev);
      next.delete(check.name);
      return next;
    });
  };

  const handleRunAll = async () => {
    if (!selectedTable) {
      alert('Please select a table first');
      return;
    }
    
    if (onRunAllValidations) {
      await onRunAllValidations(selectedTable.name, selectedTable.schema);
    } else {
      for (const check of dataQualityChecks) {
        await handleRunCheck(check);
      }
    }
  };

  const getCheckStatus = (checkName) => {
    if (runningChecks.has(checkName)) return 'running';
    return validationResults[checkName]?.status || 'pending';
  };

  const passedCount = Object.values(validationResults).filter(r => r.status === 'passed').length;
  const failedCount = Object.values(validationResults).filter(r => r.status === 'failed').length;

  return (
    <div className="dj-control-panel">
      <div className="dj-control-title">
        <Shield size={16} />
        Data Validation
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

      <div style={{ 
        display: 'flex', 
        gap: '1rem', 
        marginBottom: '1rem',
        justifyContent: 'center'
      }}>
        <div className="dj-metric-card" style={{ flex: 1 }}>
          <div className="dj-metric-value" style={{ color: 'var(--dj-accent-green)' }}>
            {passedCount}
          </div>
          <div className="dj-metric-label">Passed</div>
        </div>
        <div className="dj-metric-card" style={{ flex: 1 }}>
          <div className="dj-metric-value" style={{ color: 'var(--dj-accent-red)' }}>
            {failedCount}
          </div>
          <div className="dj-metric-label">Failed</div>
        </div>
        <div className="dj-metric-card" style={{ flex: 1 }}>
          <div className="dj-metric-value">
            {dataQualityChecks.length - passedCount - failedCount}
          </div>
          <div className="dj-metric-label">Pending</div>
        </div>
      </div>

      <button 
        className="dj-button dj-button-primary" 
        style={{ width: '100%', marginBottom: '1rem' }}
        onClick={handleRunAll}
        disabled={!selectedTable}
      >
        Run All Validations
      </button>

      <div className="dj-validation-checks">
        {dataQualityChecks.map(check => {
          const status = getCheckStatus(check.name);
          const result = validationResults[check.name];
          return (
            <div 
              key={check.name}
              className={`dj-check-card ${status}`}
              onClick={() => handleRunCheck(check)}
              title={result?.details || check.description}
            >
              <div className="dj-check-icon">
                {status === 'running' ? (
                  <Loader size={24} className="spinning" style={{ animation: 'spin 1s linear infinite' }} />
                ) : status === 'passed' ? (
                  <CheckCircle size={24} color="var(--dj-accent-green)" />
                ) : status === 'failed' ? (
                  <XCircle size={24} color="var(--dj-accent-red)" />
                ) : (
                  <span>{check.icon}</span>
                )}
              </div>
              <div className="dj-check-name">{check.name}</div>
              <div className="dj-check-desc">
                {result?.details || check.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TestSuitePanel() {
  const totalTests = testSuites.reduce((acc, s) => acc + s.tests, 0);
  const totalPassed = testSuites.reduce((acc, s) => acc + s.passed, 0);
  const passRate = Math.round((totalPassed / totalTests) * 100);

  return (
    <div className="dj-control-panel">
      <div className="dj-control-title">
        <CheckCircle size={16} />
        Test Suites
      </div>

      <div className="dj-progress-ring">
        <svg width="100" height="100">
          <defs>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--dj-accent-green)" />
              <stop offset="100%" stopColor="var(--dj-accent-blue)" />
            </linearGradient>
          </defs>
          <circle className="bg" cx="50" cy="50" r="42" />
          <circle 
            className="progress" 
            cx="50" 
            cy="50" 
            r="42"
            strokeDasharray={`${2 * Math.PI * 42}`}
            strokeDashoffset={`${2 * Math.PI * 42 * (1 - passRate / 100)}`}
          />
        </svg>
        <div className="dj-progress-text">{passRate}%</div>
      </div>

      <div className="dj-test-grid">
        {testSuites.map(suite => (
          <div key={suite.name} className="dj-test-item">
            <span className="dj-test-name">{suite.name}</span>
            <div className="dj-test-status">
              <span className="dj-test-passed">{suite.passed}</span>
              <span>/</span>
              <span>{suite.tests}</span>
              {suite.failed > 0 && (
                <span className="dj-test-failed">({suite.failed} failed)</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <button 
        className="dj-button dj-button-success" 
        style={{ width: '100%', marginTop: '1rem' }}
      >
        Run All Test Suites
      </button>
    </div>
  );
}
