import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header.jsx';
import Tabs from './components/Tabs.jsx';
import ProfilesTab from './components/tabs/ProfilesTab.jsx';
import StatusTab from './components/tabs/StatusTab.jsx';
import HistoryTab from './components/tabs/HistoryTab.jsx';
import TimeTrackingTab from './components/tabs/TimeTrackingTab.jsx';
import { AdminLoginModal, WelcomeModal } from './components/Modals.jsx';
import { useConnection } from './useApi.js';
import { api, setAdminToken } from './api.js';

function useToast() {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((msg) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 1800);
  }, []);
  return { toasts, toast };
}

export default function App() {
  const [tab, setTab]                       = useState('status');
  const [isAdmin, setIsAdmin]               = useState(false);
  const [showLogin, setShowLogin]           = useState(false);
  const [showWelcome, setShowWelcome]       = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(true);
  const { toasts, toast } = useToast();
  const { connected, label: syncLabel } = useConnection(10000);

  // Fall back from tracking tab if admin is revoked
  useEffect(() => {
    if (!isAdmin && tab === 'tracking') setTab('status');
  }, [isAdmin]);

  // Ctrl+Shift+A → toggle admin
  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        if (isAdmin) { setIsAdmin(false); setAdminToken(null); toast('🔒 Logged out'); }
        else setShowLogin(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isAdmin]);

  const toggleAdmin = () => {
    if (isAdmin) { setIsAdmin(false); setAdminToken(null); toast('🔒 Logged out'); }
    else setShowLogin(true);
  };

  return (
    <div className="kit-app">
      <Header
        connected={connected}
        syncLabel={syncLabel}
        isAdmin={isAdmin}
        onToggleAdmin={toggleAdmin}
        updateAvailable={updateAvailable}
        onShowUpdate={() => { setUpdateAvailable(false); toast('⬆️ Opening download page…'); window.open('http://141.145.153.32:5000/update', '_blank'); }}
      />

      <Tabs value={tab} onChange={setTab} isAdmin={isAdmin} />

      <div className="tab-body">
        <div className="kit-fade-in" key={tab + String(isAdmin)} style={{ height: '100%' }}>
          {tab === 'profiles' && <ProfilesTab isAdmin={isAdmin} toast={toast} />}
          {tab === 'status'   && <StatusTab   toast={toast} />}
          {tab === 'history'  && <HistoryTab  isAdmin={isAdmin} toast={toast} />}
          {tab === 'tracking' && isAdmin && <TimeTrackingTab toast={toast} />}
        </div>
      </div>

      <div className="footer">
        <span>© Tangent Landscape Architecture · BIM Insight v2.0</span>
        <span>
          {isAdmin ? '🔓 Admin' : '🔒 View only'}
          {' · '}
          {connected ? 'Cloud OK' : 'Offline'}
          {' · '}
          <kbd style={{ fontFamily: 'var(--font-mono)', fontSize: 10, background: 'var(--border)', borderRadius: 3, padding: '0 4px' }}>Ctrl+Shift+A</kbd>
          {' '}admin
        </span>
      </div>

      {showLogin && (
        <AdminLoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={(token) => {
            setShowLogin(false);
            setIsAdmin(true);
            setAdminToken(token || 'Tangent@2026');
            toast('🔓 Admin unlocked');
          }}
        />
      )}
      {showWelcome && (
        <WelcomeModal
          onContinue={(n) => { setShowWelcome(false); toast(`👋 Welcome, ${n.split(' ')[0]}`); }}
        />
      )}

      {/* Replay onboarding */}
      <div style={{ position: 'absolute', bottom: 38, right: 14, zIndex: 40 }}>
        <button className="btn btn-secondary" onClick={() => setShowWelcome(true)} style={{ fontSize: 11 }}>
          👋 Replay onboarding
        </button>
      </div>

      {/* Toast stack */}
      <div style={{ position: 'absolute', bottom: 44, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', zIndex: 60, pointerEvents: 'none' }}>
        {toasts.map(t => (
          <div key={t.id} style={{ background: '#0F172A', color: '#fff', padding: '8px 16px', borderRadius: 6, fontSize: 12, fontWeight: 500, boxShadow: '0 4px 16px rgba(0,0,0,.25)', animation: 'kit-toast .3s cubic-bezier(.2,0,0,1)' }}>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
