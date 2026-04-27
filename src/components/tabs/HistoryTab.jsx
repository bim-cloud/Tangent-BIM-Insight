import { useState } from 'react';
import { useApi } from '../../useApi.js';
import { api } from '../../api.js';
import { MOCK } from '../../mockData.js';

const EVT_BG = {
  LOGIN:         'var(--success-50)',
  LOGOUT:        'var(--danger-50)',
  ID_SHARED:     'var(--warning-50)',
  ID_SWITCHED:   'var(--warning-50)',
  PROJECT_OPEN:  'var(--primary-50)',
  PROJECT_CLOSE: '#fff',
  MEETING_START: 'var(--admin-50)',
};
const EVT_COLOR = {
  LOGIN:         'var(--success-500)',
  LOGOUT:        'var(--danger-500)',
  ID_SHARED:     'var(--warning-500)',
  ID_SWITCHED:   'var(--warning-500)',
  PROJECT_OPEN:  'var(--primary-500)',
  PROJECT_CLOSE: 'var(--fg-3)',
  MEETING_START: 'var(--admin-500)',
};
const EVENT_TYPES = ['ALL', 'LOGIN', 'LOGOUT', 'ID_SHARED', 'ID_SWITCHED', 'PROJECT_OPEN', 'PROJECT_CLOSE', 'MEETING_START'];

export default function HistoryTab({ isAdmin, toast }) {
  const [filterDate, setFilterDate]   = useState('');
  const [filterEvent, setFilterEvent] = useState('ALL');

  const { data: history, loading, error, refresh } = useApi(
    () => api.getHistory(filterDate || undefined, filterEvent),
    MOCK.history,
    [filterDate, filterEvent],
  );

  const handleExport = async () => {
    try {
      await api.exportHistory(filterDate || undefined);
      toast('📥 Exported history.csv');
    } catch {
      toast('📥 Export unavailable offline');
    }
  };

  const handleClear = async () => {
    const scope = filterDate ? `for ${filterDate}` : 'all time';
    if (!window.confirm(`Clear history ${scope}? This cannot be undone.`)) return;
    try {
      await api.clearHistory(filterDate || undefined);
      toast('🗑️ History cleared');
      refresh();
    } catch {
      toast('🗑️ Clear failed — check connection');
    }
  };

  const rows = history || [];

  return (
    <div className="tab-grid" style={{ gridTemplateRows: 'auto 1fr 44px', height: '100%' }}>
      {/* Toolbar */}
      <div className="toolbar">
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary-500)' }}>Activity Log</span>

        {/* Date filter */}
        <input
          className="input"
          type="date"
          value={filterDate}
          onChange={e => setFilterDate(e.target.value)}
          style={{ width: 148 }}
          title="Filter by date"
        />
        {filterDate && (
          <button className="btn btn-secondary" onClick={() => setFilterDate('')} title="Clear date filter">
            ↩️ All dates
          </button>
        )}

        {/* Event type filter */}
        <select
          className="input"
          value={filterEvent}
          onChange={e => setFilterEvent(e.target.value)}
          style={{ width: 160, padding: '6px 8px' }}
        >
          {EVENT_TYPES.map(t => <option key={t} value={t}>{t === 'ALL' ? 'All events' : t}</option>)}
        </select>

        <button className="btn btn-primary" style={{ marginLeft: 4 }} onClick={() => { refresh(); toast('🔄 Refreshed'); }}>
          🔄 Refresh
        </button>

        {error && <span style={{ fontSize: 11, color: 'var(--warning-500)', marginLeft: 'auto' }}>⚠ Offline — cached data</span>}

        <span style={{ color: 'var(--fg-4)', fontSize: 11, marginLeft: error ? 8 : 'auto' }}>
          {rows.length} event{rows.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* DataGrid */}
      <div className="card-bar-shell">
        <div className="dg">
          <div className="dg-head" style={{ gridTemplateColumns: '150px 140px 140px 200px 200px 1fr' }}>
            <span>Timestamp</span>
            <span>Event</span>
            <span>Person</span>
            <span>Autodesk Email</span>
            <span>Previous Email</span>
            <span>Machine</span>
          </div>
          <div className="dg-body">
            {loading && rows.length === 0 && (
              <div style={{ padding: 24, color: 'var(--fg-4)', fontSize: 12 }}>Loading…</div>
            )}
            {!loading && rows.length === 0 && (
              <div style={{ padding: 24, color: 'var(--fg-4)', fontStyle: 'italic', fontSize: 12 }}>
                No events found
              </div>
            )}
            {rows.map((h, i) => (
              <div
                key={i}
                className="dg-row"
                style={{
                  gridTemplateColumns: '150px 140px 140px 200px 200px 1fr',
                  background: EVT_BG[h.evt] || '#fff',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--fg-2)' }}>{h.ts}</span>
                <span style={{ fontWeight: 600, color: EVT_COLOR[h.evt] }}>{h.evt}</span>
                <span className="col-name">{h.person}</span>
                <span className="col-meta">{h.email}</span>
                <span className="col-meta">{h.prev || '—'}</span>
                <span className="col-mono">{h.machine}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
        <button className="btn btn-primary" onClick={handleExport}>📥 Export</button>
        {isAdmin && (
          <button className="btn btn-danger" onClick={handleClear}>🗑️ Clear</button>
        )}
      </div>
    </div>
  );
}
