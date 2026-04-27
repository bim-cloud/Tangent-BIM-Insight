// App.jsx — Composes the whole kit. State for tab + admin + modals + toasts.
function App() {
  const [tab, setTab] = React.useState("status");
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [showLogin, setShowLogin] = React.useState(false);
  const [showWelcome, setShowWelcome] = React.useState(false);
  const [updateAvailable, setUpdateAvailable] = React.useState(true);

  // Toast system
  const [toasts, setToasts] = React.useState([]);
  React.useEffect(() => {
    window.flashToast = (msg) => {
      const id = Math.random().toString(36).slice(2);
      setToasts(t => [...t, { id, msg }]);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 1800);
    };
  }, []);

  const toggleAdmin = () => {
    if (isAdmin) {
      setIsAdmin(false);
      flashToast("🔒 Logged out");
    } else {
      setShowLogin(true);
    }
  };

  return (
    <div className="kit-app">
      <Header
        connected
        isAdmin={isAdmin}
        onToggleAdmin={toggleAdmin}
        onShowUpdate={() => { setUpdateAvailable(false); flashToast("⬆️ Opening download page…"); }}
        updateAvailable={updateAvailable}
      />
      <Tabs value={tab} onChange={setTab} isAdmin={isAdmin} />
      <div className="tab-body" data-screen-label={`Tab ${tab}`}>
        <div className="kit-fade-in" key={tab + isAdmin} style={{ height: "100%" }}>
          {tab === "profiles" && <ProfilesTab isAdmin={isAdmin} />}
          {tab === "status"   && <StatusTab />}
          {tab === "history"  && <HistoryTab isAdmin={isAdmin} />}
          {tab === "tracking" && isAdmin && <TimeTrackingTab />}
        </div>
      </div>

      <div className="footer">
        <span>© Tangent Landscape Architecture · BIM Insight v2.0</span>
        <span>{isAdmin ? "🔓 Admin" : "🔒 View only"} · 8 active users · Cloud OK</span>
      </div>

      {showLogin && (
        <AdminLoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={() => { setShowLogin(false); setIsAdmin(true); flashToast("🔓 Admin unlocked"); }}
        />
      )}
      {showWelcome && (
        <WelcomeModal onContinue={(n) => { setShowWelcome(false); flashToast(`👋 Welcome, ${n.split(" ")[0]}`); }} />
      )}

      {/* Help button bottom-right to relaunch onboarding */}
      <div style={{ position: "absolute", bottom: 38, right: 14, zIndex: 40 }}>
        <button className="btn btn-secondary" onClick={() => setShowWelcome(true)} style={{ fontSize: 11 }}>
          👋 Replay onboarding
        </button>
      </div>

      {/* Toast stack */}
      <div style={{ position: "absolute", bottom: 44, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", gap: 6, alignItems: "center", zIndex: 60, pointerEvents: "none" }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: "#0F172A", color: "#fff",
            padding: "8px 16px", borderRadius: 6,
            fontSize: 12, fontWeight: 500,
            boxShadow: "0 4px 16px rgba(0,0,0,.25)",
            animation: "kit-toast .3s cubic-bezier(.2,0,0,1)",
          }}>{t.msg}</div>
        ))}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
