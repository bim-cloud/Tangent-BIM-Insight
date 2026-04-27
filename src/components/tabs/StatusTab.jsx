import { useState, useEffect } from 'react';
import { useApi } from '../../useApi.js';
import { api } from '../../api.js';
import { MOCK } from '../../mockData.js';

const REFRESH_INTERVAL = 30; // seconds

export default function StatusTab({ toast }) {
  // Poll every 30 s automatically
  const { data: sessions, loading, error, refresh } = useApi(
    api.getSessions,
    MOCK.sessions,
    [],
    REFRESH_INTERVAL * 1000,
  );

  const [countdown, setCountdown] = useState(REFRESH_INTERVAL);
  const [lastAt, setLastAt] = useState(new Date());

  // Countdown tick — reset when data changes
  useEffect(() => {
    if (!loading) {
      setLastAt(new Date());
      setCountdown(REFRESH_INTERVAL);
    }
  }, [sessions, loading]);

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(c => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const handleRefresh = () => {
    refresh();
    toast('🔄 Refreshed');
  };

  if (loading && !sessions) return <div className="state-loading">Loading sessions…</div>;

  const rows = sessions || [];
  const activeCount = rows.filter(s => s.in).length;
  const sharedCount = rows.filter(s => s.status === 'SHARED').length;

  return (
    <div className="tab-grid" style={{ gridTemplateRows: 'auto 1fr', height: '100%' }}>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={handleRefresh}>🔄 Refresh</button>
        <span style={{ color: 'var(--fg-4)', fontSize: 11 }}>
          Last: {lastAt.toLocaleTimeString()} · auto-refresh in {countdown}s
        </span>
        <span style={{ marginLeft: 8, display: 'flex', gap: 8 }}>
          <span className="pill" style={{ background: 'var(--success-50)', color: 'var(--success-500)', border: '1px solid var(--success-100)' }}>
            🟢 {activeCount} active
          </span>
          {sharedCount > 0 && (
            <span className="pill" style={{ background: 'var(--warning-50)', color: 'var(--warning-500)', border: '1px solid #FDE68A' }}>
              ⚠ {sharedCount} shared ID
            </span>
          )}
        </span>
        {error && <span style={{ fontSize: 11, color: 'var(--warning-500)', marginLeft: 'auto' }}>⚠ Offline — cached data</span>}
      </div>

      <div className="card-bar-shell">
        <div className="dg">
          <div className="dg-head" style={{ gridTemplateColumns: '36px 1.2fr 2fr 1fr 1fr 70px 90px 1.4fr' }}>
            <span>SL</span>
            <span>Person Name</span>
            <span>Autodesk Email</span>
            <span>Windows User</span>
            <span>Machine ID</span>
            <span>Status</span>
            <span>ID Status</span>
            <span>Shared ID</span>
          </div>
          <div className="dg-body">
            {rows.length === 0 && (
              <div style={{ padding: 24, color: 'var(--fg-4)', fontStyle: 'italic', fontSize: 12 }}>
                No active sessions
              </div>
            )}
            {rows.map((s, i) => {
              const cls = [
                s.current ? 'selected' : '',
                s.row === 'shared' ? 'shared' : '',
                !s.current && !s.row && i % 2 ? 'zebra' : '',
              ].filter(Boolean).join(' ');
              return (
                <div
                  key={s.sl}
                  className={`dg-row ${cls}`}
                  style={{ gridTemplateColumns: '36px 1.2fr 2fr 1fr 1fr 70px 90px 1.4fr' }}
                >
                  <span style={{ color: 'var(--fg-4)', textAlign: 'center' }}>{s.sl}</span>
                  <span className="col-name">{s.person}</span>
                  <span className="col-meta">{s.email}</span>
                  <span className="col-meta">{s.win}</span>
                  <span className="col-mono">{s.machine}</span>
                  <span className={s.in ? 'col-status-in' : 'col-status-out'}>
                    {s.in ? '✅ In' : '❌ Out'}
                  </span>
                  <span style={{ color: s.status === 'SHARED' ? 'var(--warning-500)' : 'var(--success-500)', fontWeight: 600 }}>
                    {s.status === 'SHARED' ? '⚠ SHARED' : '✓ OK'}
                  </span>
                  <span className="col-shared">{s.shared || '—'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
