// Modals.jsx — Admin login + onboarding (faux modal overlays).
function AdminLoginModal({ onClose, onSuccess }) {
  const [pwd, setPwd] = React.useState("");
  const [err, setErr] = React.useState(false);
  const [attempts, setAttempts] = React.useState(0);

  const submit = () => {
    if (pwd === "Tangent@2026") {
      onSuccess();
    } else {
      setErr(true);
      setAttempts(a => a + 1);
      setTimeout(() => setErr(false), 350);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card kit-fade-in"
           style={{ width: 400, animation: "kit-pop .25s cubic-bezier(.2,0,0,1)" }}
           onClick={e => e.stopPropagation()}>
        <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 36 }}>🔐</span>
            <div>
              <div className="ds-h2" style={{ color: "var(--onboard-cta)", fontSize: 18, fontWeight: 700 }}>Admin Authentication</div>
              <div style={{ fontSize: 12, color: "var(--fg-4)" }}>Enter admin password to unlock</div>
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
              onKeyDown={e => e.key === "Enter" && submit()}
              style={{ animation: err ? "kit-shake .35s" : "none", borderColor: err ? "var(--danger-500)" : undefined }}
              placeholder="Tangent@2026"
            />
          </div>
          {attempts > 0 && (
            <div style={{ fontSize: 11, color: attempts >= 3 ? "var(--danger-500)" : "var(--fg-4)" }}>
              {attempts >= 3 ? `${attempts} failed attempts — account will lock at 5` : `Hint: try Tangent@2026`}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <button className="btn btn-secondary" onClick={onClose} style={{ minWidth: 80, justifyContent: "center" }}>Cancel</button>
            <button className="btn" onClick={submit}
                    style={{ background: "var(--onboard-cta)", color: "#fff", fontWeight: 700, minWidth: 100, justifyContent: "center" }}>
              🔓 Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function WelcomeModal({ onContinue }) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const valid = name.trim().length >= 2;
  return (
    <div className="modal-overlay">
      <div className="modal-card welcome" style={{ animation: "kit-pop .3s cubic-bezier(.2,0,0,1)" }}>
        <div className="modal-cyan-hero">
          <div className="ds-display" style={{ fontSize: 28, fontWeight: 700 }}>👋 Welcome!</div>
          <div style={{ fontSize: 14, color: "var(--onboard-text)", marginTop: 6 }}>Let's set up your profile</div>
        </div>
        <div style={{ padding: "24px 32px" }}>
          <div style={{ fontSize: 16, color: "#333", marginBottom: 8 }}>Please enter your full name</div>
          <div style={{ fontSize: 12, color: "#666", marginBottom: 14 }}>This will be used to identify you in reports and dashboards.</div>
          <input className="input" placeholder="Your Name (e.g., John Smith)" value={name}
                 onChange={e => setName(e.target.value)} style={{ marginBottom: 16 }} />
          <div style={{ fontSize: 14, color: "#333", marginBottom: 8 }}>Work Email (Optional)</div>
          <input className="input" placeholder="name@tangentlandscape.com" value={email}
                 onChange={e => setEmail(e.target.value)} />
        </div>
        <div style={{ background: "#F5F5F5", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11, color: "#999" }}>This information is stored locally.</span>
          <button className="btn"
                  disabled={!valid}
                  onClick={() => onContinue(name, email)}
                  style={{ background: valid ? "var(--onboard-1)" : "#CBD5E1", color: "#fff", fontWeight: 600, padding: "10px 24px", fontSize: 14 }}>
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}

window.AdminLoginModal = AdminLoginModal;
window.WelcomeModal = WelcomeModal;
