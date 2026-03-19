import { useState } from 'react';
import { Code, BarChart3, Eye, RefreshCw, Copy, ChevronDown, ChevronRight, Layers } from 'lucide-react';
import { fetchDDL, fetchProfile, fetchSemanticViews } from '../utils/api';

export function TableInspector({ selectedTable }) {
  const [ddl, setDdl] = useState('');
  const [profile, setProfile] = useState(null);
  const [semanticViews, setSemanticViews] = useState([]);
  const [loading, setLoading] = useState({ ddl: false, profile: false, sv: false });
  const [expanded, setExpanded] = useState({ ddl: true, profile: true, topValues: true, sv: true });
  const [copied, setCopied] = useState(false);

  const toggle = (key) => setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  const loadAll = async () => {
    if (!selectedTable) return;
    setLoading({ ddl: true, profile: true, sv: true });
    const s = selectedTable.schema;
    const t = selectedTable.name;

    const [ddlRes, profileRes, svRes] = await Promise.allSettled([
      fetchDDL(s, t),
      fetchProfile(s, t),
      fetchSemanticViews(s, t),
    ]);

    if (ddlRes.status === 'fulfilled') setDdl(ddlRes.value.ddl || '');
    if (profileRes.status === 'fulfilled') setProfile(profileRes.value);
    if (svRes.status === 'fulfilled') setSemanticViews(svRes.value || []);
    setLoading({ ddl: false, profile: false, sv: false });
  };

  const copyDDL = () => {
    navigator.clipboard.writeText(ddl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const SectionHeader = ({ label, icon, sectionKey, count }) => (
    <div
      className="dj-inspector-section-header"
      onClick={() => toggle(sectionKey)}
      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.75rem 0', borderBottom: '1px solid var(--dj-border)' }}
    >
      {expanded[sectionKey] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      {icon}
      <span style={{ fontFamily: "'Orbitron', monospace", fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--dj-accent-blue)' }}>{label}</span>
      {count !== undefined && (
        <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--dj-text-muted)', background: 'var(--dj-bg-dark)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{count}</span>
      )}
    </div>
  );

  return (
    <div className="dj-control-panel">
      <div className="dj-control-title">
        <Layers size={16} />
        Table Inspector
        {selectedTable && (
          <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--dj-accent-purple)' }}>
            {selectedTable.schema}.{selectedTable.name}
          </span>
        )}
      </div>

      <button
        className="dj-button dj-button-primary"
        style={{ width: '100%', marginBottom: '1rem' }}
        onClick={loadAll}
        disabled={!selectedTable || loading.ddl || loading.profile || loading.sv}
      >
        {loading.ddl || loading.profile || loading.sv ? (
          <><RefreshCw size={14} style={{ marginRight: '6px', animation: 'spin 1s linear infinite' }} />Inspecting...</>
        ) : (
          <><Layers size={14} style={{ marginRight: '6px' }} />Inspect Table</>
        )}
      </button>

      {!selectedTable && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--dj-text-muted)', fontSize: '0.8rem' }}>
          Select a table from the Explorer tab to inspect it
        </div>
      )}

      <div className="dj-scrollbar" style={{ maxHeight: '600px', overflow: 'auto' }}>
        {ddl && (
          <>
            <SectionHeader label="DDL" icon={<Code size={14} />} sectionKey="ddl" />
            {expanded.ddl && (
              <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <button
                  className="dj-button dj-button-outline"
                  onClick={copyDDL}
                  style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', padding: '0.4rem 0.6rem', fontSize: '0.65rem', zIndex: 1 }}
                >
                  <Copy size={12} style={{ marginRight: '4px' }} />
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <pre className="dj-inspector-ddl" style={{
                  background: 'var(--dj-bg-dark)', borderRadius: '8px', padding: '1rem', fontSize: '0.7rem',
                  fontFamily: "'JetBrains Mono', monospace", color: 'var(--dj-accent-blue)', overflow: 'auto',
                  maxHeight: '250px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', border: '1px solid var(--dj-border)',
                }}>{ddl}</pre>
              </div>
            )}
          </>
        )}

        {profile && (
          <>
            <SectionHeader label="Column Profile" icon={<BarChart3 size={14} />} sectionKey="profile" count={`${profile.columnCount} cols / ${profile.totalRows.toLocaleString()} rows`} />
            {expanded.profile && (
              <div style={{ marginBottom: '1rem', overflow: 'auto' }}>
                <table className="dj-results-table" style={{ fontSize: '0.7rem' }}>
                  <thead>
                    <tr>
                      <th>Column</th>
                      <th>Type</th>
                      <th>Distinct</th>
                      <th>Nulls</th>
                      <th>Complete</th>
                      <th>Min</th>
                      <th>Max</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.profile.map(col => (
                      <tr key={col.name}>
                        <td style={{ color: 'var(--dj-accent-blue)', fontWeight: 500 }}>{col.name}</td>
                        <td style={{ color: 'var(--dj-text-muted)', fontSize: '0.65rem' }}>{col.type}</td>
                        <td>{col.distinctCount.toLocaleString()}</td>
                        <td style={{ color: col.nullCount > 0 ? 'var(--dj-accent-orange)' : 'var(--dj-accent-green)' }}>
                          {col.nullCount.toLocaleString()}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <div style={{
                              width: '40px', height: '6px', background: 'var(--dj-bg-dark)', borderRadius: '3px', overflow: 'hidden',
                            }}>
                              <div style={{
                                width: `${col.completeness}%`, height: '100%', borderRadius: '3px',
                                background: col.completeness >= 95 ? 'var(--dj-accent-green)' : col.completeness >= 80 ? 'var(--dj-accent-orange)' : 'var(--dj-accent-red)',
                              }} />
                            </div>
                            <span style={{ fontSize: '0.65rem' }}>{col.completeness}%</span>
                          </div>
                        </td>
                        <td style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.65rem' }}
                            title={col.min || ''}>{col.min || '-'}</td>
                        <td style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.65rem' }}
                            title={col.max || ''}>{col.max || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <SectionHeader label="Most Common Values" icon={<BarChart3 size={14} />} sectionKey="topValues" count={`${profile.profile.filter(c => c.topValues.length > 0).length} columns`} />
            {expanded.topValues && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
                {profile.profile.filter(c => c.topValues.length > 0).map(col => {
                  const maxCount = col.topValues[0]?.count || 1;
                  return (
                    <div key={col.name} style={{
                      background: 'var(--dj-bg-card)', borderRadius: '8px', padding: '0.75rem',
                      border: '1px solid var(--dj-border)',
                    }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--dj-accent-blue)', marginBottom: '0.5rem' }}>
                        {col.name}
                      </div>
                      {col.topValues.map((tv, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                          <div style={{
                            flex: 1, maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap', fontSize: '0.65rem', color: 'var(--dj-text-secondary)',
                          }} title={tv.value}>{tv.value}</div>
                          <div style={{ flex: 2, height: '8px', background: 'var(--dj-bg-dark)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{
                              width: `${(tv.count / maxCount) * 100}%`, height: '100%', borderRadius: '4px',
                              background: `linear-gradient(90deg, var(--dj-accent-blue), var(--dj-accent-purple))`,
                            }} />
                          </div>
                          <span style={{ fontSize: '0.6rem', color: 'var(--dj-text-muted)', minWidth: '40px', textAlign: 'right' }}>
                            {tv.count.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {semanticViews.length > 0 && (
          <>
            <SectionHeader label="Related Semantic Views" icon={<Eye size={14} />} sectionKey="sv" count={semanticViews.length} />
            {expanded.sv && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                {semanticViews.map(sv => (
                  <div key={`${sv.schema}.${sv.name}`} style={{
                    background: 'var(--dj-bg-card)', borderRadius: '8px', padding: '1rem',
                    border: '1px solid var(--dj-border)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Eye size={14} color="var(--dj-accent-purple)" />
                      <span style={{ fontWeight: 600, color: 'var(--dj-accent-purple)', fontSize: '0.85rem' }}>
                        {sv.schema}.{sv.name}
                      </span>
                    </div>
                    {sv.comment && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--dj-text-secondary)', marginBottom: '0.5rem', lineHeight: 1.5 }}>
                        {sv.comment.length > 200 ? sv.comment.slice(0, 200) + '...' : sv.comment}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      {sv.dimensions.length > 0 && (
                        <div style={{ flex: 1, minWidth: '120px' }}>
                          <div style={{ fontSize: '0.65rem', color: 'var(--dj-accent-blue)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.3rem' }}>
                            Dimensions ({sv.dimensions.length})
                          </div>
                          {sv.dimensions.slice(0, 6).map(d => (
                            <div key={d.name} style={{ fontSize: '0.65rem', color: 'var(--dj-text-muted)', padding: '0.15rem 0' }}>
                              {d.name} {d.type && <span style={{ color: 'var(--dj-border)' }}>({d.type})</span>}
                            </div>
                          ))}
                          {sv.dimensions.length > 6 && <div style={{ fontSize: '0.6rem', color: 'var(--dj-text-muted)' }}>+{sv.dimensions.length - 6} more</div>}
                        </div>
                      )}
                      {sv.facts.length > 0 && (
                        <div style={{ flex: 1, minWidth: '120px' }}>
                          <div style={{ fontSize: '0.65rem', color: 'var(--dj-accent-green)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.3rem' }}>
                            Facts ({sv.facts.length})
                          </div>
                          {sv.facts.slice(0, 6).map(f => (
                            <div key={f.name} style={{ fontSize: '0.65rem', color: 'var(--dj-text-muted)', padding: '0.15rem 0' }}>
                              {f.name} {f.type && <span style={{ color: 'var(--dj-border)' }}>({f.type})</span>}
                            </div>
                          ))}
                          {sv.facts.length > 6 && <div style={{ fontSize: '0.6rem', color: 'var(--dj-text-muted)' }}>+{sv.facts.length - 6} more</div>}
                        </div>
                      )}
                      {sv.metrics.length > 0 && (
                        <div style={{ flex: 1, minWidth: '120px' }}>
                          <div style={{ fontSize: '0.65rem', color: 'var(--dj-accent-orange)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.3rem' }}>
                            Metrics ({sv.metrics.length})
                          </div>
                          {sv.metrics.slice(0, 6).map(m => (
                            <div key={m.name} style={{ fontSize: '0.65rem', color: 'var(--dj-text-muted)', padding: '0.15rem 0' }}>
                              {m.name}
                            </div>
                          ))}
                          {sv.metrics.length > 6 && <div style={{ fontSize: '0.6rem', color: 'var(--dj-text-muted)' }}>+{sv.metrics.length - 6} more</div>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {!ddl && !profile && semanticViews.length === 0 && selectedTable && !loading.ddl && !loading.profile && !loading.sv && (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--dj-text-muted)', fontSize: '0.8rem' }}>
            Click "Inspect Table" to load DDL, column profile, and semantic views
          </div>
        )}
      </div>
    </div>
  );
}
