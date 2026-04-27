// StatusTab.jsx — Tab 2: current sessions DataGrid with row tinting.
function StatusTab() {
  const [refreshAt, setRefreshAt] = React.useState(new Date());
  const sessions = window.KIT_DATA.sessions;

  return (
    <div className="tab-grid" style={{ gridTemplateRows: "auto 1fr", height: "100%" }}>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setRefreshAt(new Date())}>🔄 Refresh</button>
        <span style={{ color: "var(--fg-4)", fontSize: 11 }}>
          Last refresh: {refreshAt.toLocaleTimeString()}
        </span>
      </div>

      <div className="card-bar-shell">
        <div className="dg">
          <div className="dg-head" style={{ gridTemplateColumns: "36px 1.2fr 2fr 1fr 1fr 70px 90px 1.4fr" }}>
            <span>SL</span><span>PERSON NAME</span><span>AUTODESK EMAIL</span>
            <span>WINDOWS USER</span><span>MACHINE ID</span>
            <span>STATUS</span><span>ID STATUS</span><span>SHARED ID</span>
          </div>
          <div className="dg-body">
            {sessions.map((s, i) => {
              const cls = [
                s.current ? "selected" : "",
                s.row === "shared" ? "shared" : "",
                !s.current && !s.row && i % 2 ? "zebra" : "",
              ].filter(Boolean).join(" ");
              return (
                <div
                  key={s.sl}
                  className={`dg-row ${cls}`}
                  style={{ gridTemplateColumns: "36px 1.2fr 2fr 1fr 1fr 70px 90px 1.4fr" }}
                >
                  <span style={{ color: "var(--fg-4)", textAlign: "center" }}>{s.sl}</span>
                  <span className="col-name">{s.person}</span>
                  <span className="col-meta" style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{s.email}</span>
                  <span className="col-meta">{s.win}</span>
                  <span className="col-mono">{s.machine}</span>
                  <span className={s.in ? "col-status-in" : "col-status-out"}>
                    {s.in ? "✅ In" : "❌ Out"}
                  </span>
                  <span style={{ color: s.status === "SHARED" ? "var(--warning-500)" : "var(--success-500)", fontWeight: 600 }}>
                    {s.status === "SHARED" ? "⚠ SHARED" : "✓ OK"}
                  </span>
                  <span className="col-shared" style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {s.shared || "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
window.StatusTab = StatusTab;
