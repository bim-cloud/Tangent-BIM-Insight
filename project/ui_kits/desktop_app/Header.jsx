// Header.jsx — Navy gradient header bar with logo, status chips, admin button.
function Header({ connected, isAdmin, onToggleAdmin, onShowUpdate, updateAvailable }) {
  return (
    <div className="hdr" data-screen-label="Header">
      <div className="hdr-brand">
        <img src="../../assets/Tangent_logo.png" alt="Tangent" />
        <span className="hdr-title">Tangent ID Monitor</span>
        <span className="hdr-version">v2.0</span>
      </div>

      <div className="hdr-center">
        <div className="chip-dark">
          <span className={`dot ${connected ? "dot-ok" : "dot-bad"}`}></span>
          <span>{connected ? "Connected" : "Disconnected"}</span>
        </div>
        <span style={{ color: "var(--nav-text-muted)", fontSize: 11 }}>
          Cloud sync 2s ago
        </span>
      </div>

      <div className="hdr-right">
        <button
          className="hdr-icon-btn"
          title="Web Dashboard"
          onClick={() => alert("Would open: http://141.145.153.32:5000")}
        >🌐</button>

        {updateAvailable && (
          <button className="btn btn-update" onClick={onShowUpdate}>
            ⬆️ Update
          </button>
        )}

        <span className={`hdr-admin-text${isAdmin ? " on" : ""}`}>
          {isAdmin ? "Admin" : "View only"}
        </span>
        <button
          className={`hdr-admin-btn${isAdmin ? " on" : ""}`}
          title={isAdmin ? "Log out" : "Admin login"}
          onClick={onToggleAdmin}
        >
          {isAdmin ? "🔓" : "🔐"}
        </button>
      </div>
    </div>
  );
}

window.Header = Header;
