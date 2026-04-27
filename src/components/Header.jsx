export default function Header({ connected, syncLabel, isAdmin, onToggleAdmin, updateAvailable, onShowUpdate }) {
  return (
    <div className="hdr">
      <div className="hdr-brand">
        <img src="/Tangent_logo.png" alt="Tangent" />
        <span className="hdr-title">Tangent ID Monitor</span>
        <span className="hdr-version">v2.0</span>
      </div>

      <div className="hdr-center">
        <div className="chip-dark">
          <span className={`dot ${connected ? 'dot-ok' : 'dot-bad'}`} />
          <span>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
        <span style={{ color: 'var(--nav-text-muted)', fontSize: 11 }}>
          {syncLabel}
        </span>
      </div>

      <div className="hdr-right">
        <button
          className="hdr-icon-btn"
          title="Web Dashboard"
          onClick={() => window.open('http://141.145.153.32:5000', '_blank')}
        >🌐</button>

        {updateAvailable && (
          <button className="btn btn-update" onClick={onShowUpdate}>
            ⬆️ Update
          </button>
        )}

        <span className={`hdr-admin-text${isAdmin ? ' on' : ''}`}>
          {isAdmin ? 'Admin' : 'View only'}
        </span>
        <button
          className={`hdr-admin-btn${isAdmin ? ' on' : ''}`}
          title={isAdmin ? 'Log out (Ctrl+Shift+A)' : 'Admin login (Ctrl+Shift+A)'}
          onClick={onToggleAdmin}
        >
          {isAdmin ? '🔓' : '🔐'}
        </button>
      </div>
    </div>
  );
}
