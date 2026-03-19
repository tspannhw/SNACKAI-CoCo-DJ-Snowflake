const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3
};

const CURRENT_LEVEL = LOG_LEVELS.DEBUG;

const formatTimestamp = () => {
  return new Date().toISOString();
};

const formatMessage = (level, category, message, data) => {
  const timestamp = formatTimestamp();
  const dataStr = data ? ` | ${JSON.stringify(data)}` : '';
  return `[${timestamp}] [${level}] [${category}] ${message}${dataStr}`;
};

const logToConsole = (level, category, message, data, style) => {
  const formatted = formatMessage(level, category, message, data);
  console.log(`%c${formatted}`, style);
};

const logToStorage = (level, category, message, data) => {
  try {
    const logs = JSON.parse(localStorage.getItem('dj_deck_logs') || '[]');
    logs.push({
      timestamp: formatTimestamp(),
      level,
      category,
      message,
      data
    });
    if (logs.length > 1000) logs.shift();
    localStorage.setItem('dj_deck_logs', JSON.stringify(logs));
  } catch (e) {
    console.warn('Failed to persist log:', e);
  }
};

export const logger = {
  debug: (category, message, data) => {
    if (CURRENT_LEVEL <= LOG_LEVELS.DEBUG) {
      logToConsole('DEBUG', category, message, data, 'color: #9ca3af');
      logToStorage('DEBUG', category, message, data);
    }
  },

  info: (category, message, data) => {
    if (CURRENT_LEVEL <= LOG_LEVELS.INFO) {
      logToConsole('INFO', category, message, data, 'color: #00d4ff');
      logToStorage('INFO', category, message, data);
    }
  },

  warn: (category, message, data) => {
    if (CURRENT_LEVEL <= LOG_LEVELS.WARN) {
      logToConsole('WARN', category, message, data, 'color: #f97316');
      logToStorage('WARN', category, message, data);
    }
  },

  error: (category, message, data) => {
    if (CURRENT_LEVEL <= LOG_LEVELS.ERROR) {
      logToConsole('ERROR', category, message, data, 'color: #ef4444');
      logToStorage('ERROR', category, message, data);
    }
  },

  getLogs: () => {
    try {
      return JSON.parse(localStorage.getItem('dj_deck_logs') || '[]');
    } catch {
      return [];
    }
  },

  clearLogs: () => {
    localStorage.removeItem('dj_deck_logs');
  },

  exportLogs: () => {
    const logs = logger.getLogs();
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dj-deck-logs-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
};

export const LogCategories = {
  APP: 'APP',
  SCHEMA: 'SCHEMA',
  TABLE: 'TABLE',
  VALIDATION: 'VALIDATION',
  QUERY: 'QUERY',
  TEST: 'TEST',
  DOCUMENTATION: 'DOCUMENTATION',
  UI: 'UI',
  METRICS: 'METRICS'
};
