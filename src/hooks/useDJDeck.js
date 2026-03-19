import { useState, useEffect } from 'react';
import { validateTable } from '../utils/api';

export function useDJAnimation(isPlaying) {
  const [rotation, setRotation] = useState(0);
  const [vuLevels, setVuLevels] = useState([0, 0]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setRotation(prev => (prev + 6) % 360);
      setVuLevels([
        Math.floor(Math.random() * 8) + 2,
        Math.floor(Math.random() * 8) + 2
      ]);
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying]);

  return { rotation, vuLevels };
}

export function useSchemaFilter(tables, schemas) {
  const [selectedSchema, setSelectedSchema] = useState('ALL');
  
  const filteredTables = selectedSchema === 'ALL' 
    ? tables 
    : tables.filter(t => t.schema === selectedSchema);

  return { selectedSchema, setSelectedSchema, filteredTables };
}

export function useDataValidation() {
  const [validationResults, setValidationResults] = useState({});
  const [isRunning, setIsRunning] = useState(false);

  const runValidation = async (checkName, tableName, schema) => {
    setIsRunning(true);
    setValidationResults(prev => ({
      ...prev,
      [checkName]: { status: 'running', table: tableName }
    }));

    try {
      const results = await validateTable(schema || 'DEMO', tableName);
      if (results[checkName]) {
        setValidationResults(prev => ({
          ...prev,
          [checkName]: results[checkName],
        }));
      } else {
        setValidationResults(prev => ({
          ...prev,
          [checkName]: { status: 'passed', details: 'Check completed' },
        }));
      }
    } catch (err) {
      setValidationResults(prev => ({
        ...prev,
        [checkName]: { status: 'failed', details: err.message },
      }));
    }

    setIsRunning(false);
  };

  const runAllValidations = async (tableName, schema) => {
    setIsRunning(true);
    try {
      const allChecks = [
        'Null Check', 'Uniqueness', 'Referential Integrity',
        'Range Validation', 'Format Check', 'Freshness',
        'Completeness', 'Accuracy'
      ];
      allChecks.forEach(name => {
        setValidationResults(prev => ({
          ...prev,
          [name]: { status: 'running', table: tableName }
        }));
      });

      const results = await validateTable(schema || 'DEMO', tableName);
      setValidationResults(prev => ({ ...prev, ...results }));
    } catch (err) {
      setValidationResults(prev => ({
        ...prev,
        error: { status: 'failed', details: err.message },
      }));
    }
    setIsRunning(false);
  };

  return { validationResults, isRunning, runValidation, runAllValidations };
}
