import { useState, useEffect } from 'react';
import { useApi } from '../../useApi.js';
import { api } from '../../api.js';
import { MOCK } from '../../mockData.js';

function useTimer(startStr) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
  if (!startStr || startStr === '00:00:00') return '00:00:00';
  const [h, m, s] = startStr.split(':').map(Number);
  const total = h * 3600 + m * 60 + s + tick;
  return [
    String(Math.floor(total / 3600)).padStart(2, '0'),
    String(Math.floor((total % 3600) / 60)).padStart(2, '0'),
    String(total % 60).padStart(2, '0'),
  ].join(':');
}

export default function TimeTrackingTab({ toast }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const { data, loading, error, refresh } = useApi(
    () => api.getTracking(date),
    MOCK.tracking,
    [date],
  );

  const [hovered, setHovered] = useState(null);

  const d = data || MOCK.tracking;
  const timer = useTimer(d.sessionStart);

  const handleDelete = async () => {
    if (!window.confirm(`Delete all tracking data for ${date}? This cannot be undone.`)) return;
    try {
      await api.deleteTracking(date);
      toast('🗑️ Tracking data deleted');
      refresh();
    } catch {
      toast('🗑️ Delete failed — check connection');
    }
  };

  const handleExport = async () => {
    try {
      await api.exportTracking(date);
      toast('📥 Exported tracking.csv');
    } catch {
      toast('📥 Export unavailable offline');
    }
  };

  const hourly   = d.hourly   || MOCK.tracking.hourly;
  const team     = d.team     || MOCK.tracking.team;
  const revitOpen= d.revitOpen|| MOCK.tracking.revitOpen;
  const totals   = d.totals   || MOCK.tracking.totals;

  return (
    <div className="tab-grid" style={{ gridTemplateRows: 'auto auto auto 200px 1fr', gap: 8, height: '100%' }}>
      {/* Toolbar */}
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <span style={{ fontSize: 12 }}>📅</span>
        <input className="input" type="date" value={date} style={{ width: 150 }}
               onChange={e => setDate(e.target.value)} />
        <button className="btn btn-primary" onClick={() => { refresh(); toast('🔄 Refreshed'); }}>🔄 Refresh</button>
        <button className="btn btn-secondary" onClick={() => toast('📁 Project time view')}>📁 Project Time</button>
        <button className="btn btn-secondary" onClick={handleExport}>📥 Export</button>
        <button className="btn btn-secondary" onClick={() => toast('📊 Date range export')}>📊 Range</button>
        <button className="btn btn-secondary" onClick={() => toast('📋 Project report')}>📋 Report</button>
        <button className="btn btn-danger" onClick={handleDelete}>🗑️ Delete</button>
        <span style={{ marginLeft: 'auto', color: error ? 'var(--warning-500)' : 'var(--fg-4)', fontSize: 11 }}>
          {error ? '⚠ Offline — cached data' : `${totals.total}h logged · ${date}`}
        </span>
      </div>

      {/* Session + Meeting strips */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 8 }}>
        <div className="session-strip">
          <span>📁 Project:</span>
          <span className="pill pill-project">{revitOpen[0]?.name || 'No active project'}</span>
          <span>Active:</span>
          <b style={{ color: 'var(--success-500)', fontFamily: 'var(--font-mono)' }}>{timer}</b>
          <span>Inst:</span>
          <b style={{ color: 'var(--primary-500)', fontFamily: 'var(--font-mono)' }}>{revitOpen.length}</b>
          <span>Idle:</span>
          <b style={{ color: 'var(--warning-500)', fontFamily: 'var(--font-mono)' }}>00:08:22</b>
        </div>
        <div className="session-strip" style={{ borderColor: 'var(--admin-500)' }}>
          <span style={{ fontSize: 13 }}>🟣</span>
          <span>Meeting:</span>
          <span style={{ color: 'var(--admin-500)', fontWeight: 600, fontSize: 12 }}>
            {d.meetingActive ? 'In meeting' : 'Not in a meeting'}
          </span>
          <span style={{ marginLeft: 'auto', color: 'var(--fg-4)', fontSize: 11 }}>
            Teams · Zoom · Webex monitored
          </span>
        </div>
      </div>

      {/* Revit process chips */}
      <div style={{ background: '#fff', border: '1px solid var(--success-100)', borderRadius: 'var(--radius-xl)', padding: '8px 10px', display: 'flex', gap: 8, flexWrap: 'wrap', boxShadow: 'var(--shadow-card)', minHeight: 38 }}>
        {revitOpen.length === 0
          ? <span style={{ color: 'var(--fg-4)', fontStyle: 'italic', fontSize: 12, alignSelf: 'center' }}>No projects tracked yet</span>
          : revitOpen.map(r => (
            <div key={r.name} className="pill pill-project" style={{ padding: '4px 10px' }}>
              <span style={{ fontSize: 10 }}>📄</span>
              <span style={{ fontWeight: 600 }}>{r.name}</span>
              <span style={{ color: 'var(--fg-4)' }}>·</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--fg-1)', fontWeight: 700 }}>{r.duration}</span>
            </div>
          ))
        }
      </div>

      {/* Hourly chart */}
      <div className="card-bar-shell" style={{ minHeight: 0 }}>
        <div className="card-bar">📊 Hourly Activity Breakdown</div>
        <div className="chart-placeholder" style={{ position: 'relative' }}>
          {hourly.length === 0
            ? <span style={{ color: 'var(--fg-4)', fontStyle: 'italic', fontSize: 12 }}>No data for this date</span>
            : hourly.map((h, i) => {
                const max = 60;
                const r  = (h.revit   / max) * 100;
                const m  = (h.meeting / max) * 100;
                const id = (h.idle    / max) * 100;
                const isHov = hovered === i;
                return (
                  <div
                    key={h.hr}
                    className="bar"
                    style={{ transition: 'transform .2s ease-out', transform: isHov ? 'scaleY(1.04)' : 'scaleY(1)', transformOrigin: 'bottom' }}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <div className="seg" style={{ background: 'var(--warning-500)', height: `${id}%`, transition: 'height .35s ease-out' }} />
                    <div className="seg" style={{ background: 'var(--admin-500)',   height: `${m}%`,  transition: 'height .35s ease-out' }} />
                    <div className="seg" style={{ background: 'var(--primary-500)', height: `${r}%`,  transition: 'height .35s ease-out', borderTopLeftRadius: 3, borderTopRightRadius: 3 }} />
                    <span className="bar-lbl">{h.hr}</span>
                    {isHov && (
                      <div style={{ position: 'absolute', top: 6, left: '50%', transform: 'translateX(-50%)', background: '#0F172A', color: '#fff', fontSize: 10, fontFamily: 'var(--font-mono)', padding: '4px 8px', borderRadius: 4, whiteSpace: 'nowrap', zIndex: 5, boxShadow: '0 2px 8px rgba(0,0,0,.2)' }}>
                        {h.hr}:00 · 🔵 {h.revit}m · 🟣 {h.meeting}m · 🟡 {h.idle}m
                      </div>
                    )}
                  </div>
                );
              })
          }
        </div>
        <div style={{ display: 'flex', gap: 14, padding: '8px 16px', borderTop: '1px solid var(--border-grid)', fontSize: 10.5, color: 'var(--fg-3)' }}>
          {[['var(--primary-500)', 'Revit work'], ['var(--admin-500)', 'Meetings'], ['var(--warning-500)', 'Idle']].map(([bg, label]) => (
            <span key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, background: bg, borderRadius: 2, display: 'inline-block' }} />{label}
            </span>
          ))}
        </div>
      </div>

      {/* Team + KPI badges */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 8, minHeight: 0 }}>
        <div className="card-bar-shell">
          <div className="card-bar">👥 Team Activity</div>
          <div className="dg">
            <div className="dg-head" style={{ gridTemplateColumns: '32px 100px 100px 1.2fr 90px 90px' }}>
              <span>STS</span><span>User</span><span>State</span><span>Project</span><span>Active</span><span>Idle</span>
            </div>
            <div className="dg-body">
              {team.length === 0 && (
                <div style={{ padding: 24, color: 'var(--fg-4)', fontStyle: 'italic', fontSize: 12 }}>
                  No team data for this date
                </div>
              )}
              {team.map(t => (
                <div
                  key={t.user}
                  className={['dg-row', t.current ? 'selected' : '', t.meeting ? 'meeting' : '', t.idleRow ? 'idle' : ''].filter(Boolean).join(' ')}
                  style={{ gridTemplateColumns: '32px 100px 100px 1.2fr 90px 90px' }}
                >
                  <span style={{ fontSize: 13, textAlign: 'center' }}>{t.sts}</span>
                  <span className="col-name">{t.user}</span>
                  <span className="col-meta">{t.state}</span>
                  <span className="col-meta">{t.project}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--success-500)' }}>{t.active}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--warning-500)' }}>{t.idle}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card-bar-shell">
          <div className="card-bar">📊 Today's totals</div>
          <div style={{ padding: 14 }}>
            <div className="act-badges">
              <div className="act-badge" style={{ background: '#E3F2FD' }}>
                <span className="lbl" style={{ color: '#1976D2' }}>Active Revit</span>
                <span className="val" style={{ color: '#1565C0' }}>{totals.revit}h</span>
              </div>
              <div className="act-badge" style={{ background: '#F3E5F5' }}>
                <span className="lbl" style={{ color: '#7B1FA2' }}>Meetings</span>
                <span className="val" style={{ color: '#6A1B9A' }}>{totals.meetings}h</span>
              </div>
            </div>
            <div className="act-badges" style={{ marginTop: 8 }}>
              <div className="act-badge" style={{ background: '#FFF8E1' }}>
                <span className="lbl" style={{ color: '#F57C00' }}>Idle</span>
                <span className="val" style={{ color: '#EF6C00' }}>{totals.idle}h</span>
              </div>
              <div className="act-badge" style={{ background: '#E8F5E9' }}>
                <span className="lbl" style={{ color: '#388E3C' }}>Total</span>
                <span className="val" style={{ color: '#2E7D32' }}>{totals.total}h</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
