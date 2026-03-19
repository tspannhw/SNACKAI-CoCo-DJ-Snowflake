const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `API error: ${res.status}`);
  return data;
}

export async function executeQuery(sql) {
  return request('/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql }),
  });
}

export async function fetchSchemas() {
  return request('/schemas');
}

export async function fetchTables() {
  return request('/tables');
}

export async function fetchMetrics() {
  return request('/metrics');
}

export async function fetchActivity() {
  return request('/activity');
}

export async function describeTable(schema, table) {
  return request(`/describe/${encodeURIComponent(schema)}/${encodeURIComponent(table)}`);
}

export async function validateTable(schema, table) {
  return request(`/validate/${encodeURIComponent(schema)}/${encodeURIComponent(table)}`);
}

export async function fetchDDL(schema, table) {
  return request(`/ddl/${encodeURIComponent(schema)}/${encodeURIComponent(table)}`);
}

export async function fetchProfile(schema, table) {
  return request(`/profile/${encodeURIComponent(schema)}/${encodeURIComponent(table)}`);
}

export async function fetchSemanticViews(schema, table) {
  return request(`/semantic-views/${encodeURIComponent(schema)}/${encodeURIComponent(table)}`);
}
