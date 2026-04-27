import { useState, useEffect } from 'react';
import { useApi } from '../../useApi.js';
import { api } from '../../api.js';
import { MOCK } from '../../mockData.js';

function AddProfileModal({ onClose, onSaved, toast }) {
  const [name,  setName]  = useState('');
  const [email, setEmail] = useState('');
  const [pwd,   setPwd]   = useState('');
  const [err,   setErr]   = useState('');
  const [busy,  setBusy]  = useState(false);

  const valid = name.trim().length >= 2 && email.includes('@');

  const submit = async () => {
    setBusy(true);
    setErr('');
    try {
      const profile = await api.createProfile({ name: name.trim(), email: email.trim().toLowerCase(), password: pwd || undefined });
      toast('➕ Profile created');
      onSaved(profile);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary-500)' }}>➕ New Profile</div>

          <div>
            <label className="label">Display Name</label>
            <input className="input" autoFocus value={name} onChange={e => setName(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && valid && submit()}
                   placeholder="e.g. Alex Smith" />
          </div>
          <div>
            <label className="label">Autodesk Email</label>
            <input className="input" value={email} onChange={e => setEmail(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && valid && submit()}
                   placeholder="name@tangentlandscape.com" />
          </div>
          <div>
            <label className="label">Password (optional)</label>
            <input className="input" type="password" value={pwd} onChange={e => setPwd(e.target.value)}
                   placeholder="Leave blank to set later" />
          </div>

          {err && <div style={{ fontSize: 11, color: 'var(--danger-500)' }}>{err}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={!valid || busy} onClick={submit}>
              {busy ? 'Saving…' : '💾 Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilesTab({ isAdmin, toast }) {
  const { data: remoteProfiles, loading, error, refresh } = useApi(
    api.getProfiles,
    MOCK.profiles,
  );

  const [profiles, setProfiles] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    if (remoteProfiles) {
      setProfiles(remoteProfiles);
      if (!selectedId && remoteProfiles.length) setSelectedId(remoteProfiles[0].id);
    }
  }, [remoteProfiles]);

  const list     = profiles || [];
  const selected = list.find(p => p.id === selectedId) || list[0];

  const [editName,  setEditName]  = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPwd,   setEditPwd]   = useState('');
  const [saveErr,   setSaveErr]   = useState('');
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    if (selected) {
      setEditName(selected.name);
      setEditEmail(selected.email);
      setEditPwd('');
      setSaveErr('');
    }
  }, [selectedId]);

  const save = async () => {
    setSaving(true);
    setSaveErr('');
    try {
      const updated = await api.updateProfile(selected.id, {
        name: editName, email: editEmail, password: editPwd || undefined,
      });
      setProfiles(list.map(p => p.id === selected.id ? { ...p, ...updated } : p));
      toast('💾 Profile saved');
    } catch (e) {
      // Offline — update locally
      if (e.message.includes('fetch') || e.message.includes('Failed')) {
        setProfiles(list.map(p => p.id === selected.id ? { ...p, name: editName, email: editEmail } : p));
        toast('💾 Profile saved (offline)');
      } else {
        setSaveErr(e.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const del = async () => {
    if (!window.confirm(`Delete ${selected?.name}? This cannot be undone.`)) return;
    try {
      await api.deleteProfile(selected.id);
      toast('🗑️ Profile deleted');
      refresh();
    } catch {
      toast('🗑️ Delete failed — check connection');
    }
  };

  const handleExport = async () => {
    try {
      await api.exportProfiles();
      toast('📊 Exported profiles.csv');
    } catch {
      toast('📊 Export unavailable offline');
    }
  };

  if (loading) return <div className="state-loading">Loading profiles…</div>;

  return (
    <div className="tab-grid" style={{ gridTemplateColumns: '1fr 340px', gridTemplateRows: 'auto 1fr', height: '100%' }}>
      {/* Toolbar */}
      <div style={{ gridColumn: '1 / 2', display: 'flex', gap: 8, alignItems: 'center' }}>
        <button className="btn btn-primary" onClick={() => { refresh(); toast('🔄 Refreshed'); }}>🔄 Refresh</button>
        <button className="btn btn-secondary" onClick={handleExport}>📊 Export</button>
        {isAdmin && (
          <button className="btn btn-secondary" onClick={() => setShowAdd(true)}>➕ Add Profile</button>
        )}
        {error && <span style={{ fontSize: 11, color: 'var(--warning-500)' }}>⚠ Offline — cached data</span>}
      </div>

      {/* DataGrid */}
      <div className="card-bar-shell" style={{ gridColumn: '1 / 2', gridRow: '2 / 3' }}>
        <div className="dg">
          <div className="dg-head" style={{ gridTemplateColumns: '1.6fr 2.2fr 90px' }}>
            <span>Name</span><span>Autodesk Email</span><span>Status</span>
          </div>
          <div className="dg-body">
            {list.length === 0 && (
              <div style={{ padding: 24, color: 'var(--fg-4)', fontStyle: 'italic', fontSize: 12 }}>
                No profiles found
              </div>
            )}
            {list.map((p, i) => (
              <div
                key={p.id}
                className={[
                  'dg-row',
                  selectedId === p.id ? 'selected' : '',
                  p.active ? 'active' : '',
                  !p.active && i % 2 ? 'zebra' : '',
                ].filter(Boolean).join(' ')}
                style={{ gridTemplateColumns: '1.6fr 2.2fr 90px' }}
                onClick={() => setSelectedId(p.id)}
              >
                <span className="col-name">{p.name}</span>
                <span className="col-meta">{p.email}</span>
                <span className={p.active ? 'col-status-in' : 'col-status-out'}>
                  {p.active ? '✅ Active' : '❌ Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Drawer */}
      <div className="card" style={{ gridColumn: '2 / 3', gridRow: '1 / 3', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {!isAdmin && (
          <div style={{ fontSize: 11, fontStyle: 'italic', color: 'var(--fg-4)' }}>
            🔒 Admin access required
          </div>
        )}
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary-500)' }}>Edit Profile</div>

        {selected ? (
          <>
            <div>
              <label className="label">Display Name</label>
              <input className="input" value={editName} disabled={!isAdmin}
                     onChange={e => setEditName(e.target.value)} />
            </div>
            <div>
              <label className="label">Autodesk Email</label>
              <input className="input" value={editEmail} disabled={!isAdmin}
                     onChange={e => setEditEmail(e.target.value)} />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="Leave blank to keep" disabled={!isAdmin}
                     value={editPwd} onChange={e => setEditPwd(e.target.value)} />
            </div>

            {saveErr && <div style={{ fontSize: 11, color: 'var(--danger-500)' }}>{saveErr}</div>}

            <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
              <button className="btn btn-primary"   disabled={!isAdmin || saving} onClick={save}>
                {saving ? 'Saving…' : '💾 Save'}
              </button>
              <button className="btn btn-danger"    disabled={!isAdmin} onClick={del}>🗑️ Delete</button>
            </div>
          </>
        ) : (
          <div style={{ color: 'var(--fg-4)', fontSize: 12, fontStyle: 'italic' }}>
            Select a profile to edit
          </div>
        )}
      </div>

      {showAdd && (
        <AddProfileModal
          onClose={() => setShowAdd(false)}
          onSaved={(p) => {
            setProfiles(prev => [...(prev || []), { ...p, active: true }]);
            setSelectedId(p.id);
            setShowAdd(false);
          }}
          toast={toast}
        />
      )}
    </div>
  );
}
