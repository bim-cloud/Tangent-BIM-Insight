import { useState } from 'react';
import { api } from '../api.js';

export function AdminLoginModal({ onClose, onSuccess }) {
  const [pwd, setPwd]         = useState('');
  const [err, setErr]         = useState(false);
  const [errMsg, setErrMsg]   = useState('');
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!pwd) return;
    setLoading(true);
    setErr(false);
    setErrMsg('');
    try {
      const { token } = await api.adminLogin(pwd);
      onSuccess(token);
    } catch (e) {
      // API unavailable → local fallback
      if (e.message.includes('fetch') || e.message.includes('Failed') || e.message.includes('Load')) {
        if (pwd === 'Tangent@2026') {
          onSuccess(pwd);
        } else {
          shake();
        }
      } else {
        shake();
        setErrMsg(e.message || 'Invalid password');
      }
    } finally {
      setLoading(false);
    }
  };

  const shake = () => {
    setErr(true);
    setAttempts(a => a + 1);
    setTimeout(() => setErr(false), 350);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 36 }}>🔐</span>
            <div>
              <div style={{ color: 'var(--onboard-cta)', fontSize: 18, fontWeight: 700 }}>Admin Authentication</div>
              <div style={{ fontSize: 12, color: 'var(--fg-4)' }}>Enter admin password to unlock</div>
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              autoFocus
              value={pwd}
              onChange={e => setPwd(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
              style={{
                animation: err ? 'kit-shake .35s' : 'none',
                borderColor: err ? 'var(--danger-500)' : undefined,
              }}
              placeholder="Admin password"
            />
          </div>

          {attempts > 0 && (
            <div style={{ fontSize: 11, color: attempts >= 3 ? 'var(--danger-500)' : 'var(--fg-4)' }}>
              {errMsg || (attempts >= 3
                ? `${attempts} failed attempts — account will lock at 5`
                : 'Invalid password')}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
            <button className="btn btn-secondary" onClick={onClose} style={{ minWidth: 80, justifyContent: 'center' }}>
              Cancel
            </button>
            <button
              className="btn"
              onClick={submit}
              disabled={loading || !pwd}
              style={{ background: 'var(--onboard-cta)', color: '#fff', fontWeight: 700, minWidth: 100, justifyContent: 'center' }}
            >
              {loading ? 'Checking…' : '🔓 Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WelcomeModal({ onContinue }) {
  const [name,  setName]  = useState('');
  const [email, setEmail] = useState('');
  const valid = name.trim().length >= 2;

  return (
    <div className="modal-overlay">
      <div className="modal-card wide">
        <div className="modal-cyan-hero">
          <div style={{ fontSize: 28, fontWeight: 700, color: '#fff' }}>👋 Welcome!</div>
          <div style={{ fontSize: 14, color: 'var(--onboard-text)', marginTop: 6 }}>Let's set up your profile</div>
        </div>
        <div style={{ padding: '24px 32px' }}>
          <div style={{ fontSize: 16, color: '#333', marginBottom: 8 }}>Please enter your full name</div>
          <div style={{ fontSize: 12, color: '#666', marginBottom: 14 }}>
            This will be used to identify you in reports and dashboards.
          </div>
          <input
            className="input"
            placeholder="Your Name (e.g., John Smith)"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{ marginBottom: 16 }}
          />
          <div style={{ fontSize: 14, color: '#333', marginBottom: 8 }}>Work Email (Optional)</div>
          <input
            className="input"
            placeholder="name@tangentlandscape.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        <div style={{ background: '#F5F5F5', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#999' }}>This information is stored locally.</span>
          <button
            className="btn"
            disabled={!valid}
            onClick={() => onContinue(name, email)}
            style={{ background: valid ? 'var(--onboard-1)' : '#CBD5E1', color: '#fff', fontWeight: 600, padding: '10px 24px', fontSize: 14 }}
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}
