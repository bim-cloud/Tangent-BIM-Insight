// TimeTrackingTab.jsx — Tab 4 (admin): session strip + revit chips + chart + team table.
function TimeTrackingTab() {
  const data = window.KIT_DATA;
  const [hovered, setHovered] = React.useState(null);
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Live session timer (starts at 04:12:38 + tick seconds)
  const baseSec = 4 * 3600 + 12 * 60 + 38;
  const total = baseSec + tick;
  const hh = String(Math.floor(total / 3600)).padStart(2, "0");
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");

  return (
    <div className="tab-grid" style={{ gridTemplateRows: "auto auto auto 200px 1fr", gap: 8, height: "100%" }}>
      {/* Toolbar */}
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <span style={{ fontSize: 12 }}>📅</span>
        <input className="input" type="date" defaultValue="2026-04-27" style={{ width: 150 }} />
        <button className="btn btn-primary"   onClick={() => flashToast("🔄 Refreshed")}>🔄 Refresh</button>
        <button className="btn btn-secondary" onClick={() => flashToast("📁 Project time view")}>📁 Project Time</button>
        <button className="btn btn-secondary" onClick={() => flashToast("📥 Exported XLSX")}>📥 Export</button>
        <button className="btn btn-secondary" onClick={() => flashToast("📊 Date range export")}>📊 Range</button>
        <button className="btn btn-secondary" onClick={() => flashToast("📋 Project report")}>📋 Report</button>
        <button className="btn btn-danger"    onClick={() => flashToast("🗑️ Delete confirmation")}>🗑️ Delete</button>
        <span style={{ marginLeft: "auto", color: "var(--fg-4)", fontSize: 11 }}>Workday started 09:42 · 8h 12m logged</span>
      </div>

      {/* Session + Meeting strip */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 8 }}>
        <div className="session-strip">
          <span>📁 Project:</span>
          <span className="pill pill-project">Riverside_Park.rvt</span>
          <span>Active:</span><b className="duration">{hh}:{mm}:{ss}</b>
          <span>Inst:</span><b style={{ color: "var(--primary-500)" }}>3</b>
          <span>Idle:</span><b className="idle">00:08:22</b>
        </div>
        <div className="session-strip" style={{ borderColor: "var(--admin-500)" }}>
          <span style={{ fontSize: 13 }}>🟣</span>
          <span>Meeting:</span>
          <span style={{ color: "var(--admin-500)", fontWeight: 600, fontSize: 12 }}>Not in a meeting</span>
          <span style={{ marginLeft: "auto", color: "var(--fg-4)", fontSize: 11 }}>Teams · Zoom · Webex monitored</span>
        </div>
      </div>

      {/* Revit process chips */}
      <div style={{ background: "#fff", border: "1px solid var(--success-100)", borderRadius: "var(--radius-xl)", padding: "8px 10px", display: "flex", gap: 8, flexWrap: "wrap", boxShadow: "var(--shadow-card)" }}>
        {data.revitOpen.map(r => (
          <div key={r.name} className="pill pill-project" style={{ padding: "4px 10px" }}>
            <span style={{ fontSize: 10 }}>📄</span>
            <span style={{ fontWeight: 600 }}>{r.name}</span>
            <span style={{ color: "var(--fg-4)" }}>·</span>
            <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg-1)", fontWeight: 700 }}>{r.duration}</span>
          </div>
        ))}
      </div>

      {/* Hourly chart */}
      <div className="card-bar-shell" style={{ minHeight: 0 }}>
        <div className="card-bar">📊 Hourly Activity Breakdown</div>
        <div className="chart-placeholder" style={{ position: "relative" }}>
          {data.hourly.map((h, i) => {
            const max = 60;
            const r = (h.revit / max) * 100;
            const m = (h.meeting / max) * 100;
            const id = (h.idle / max) * 100;
            const isHov = hovered === i;
            return (
              <div
                key={h.hr}
                className="bar"
                style={{ height: "100%", transition: "transform .2s ease-out", transform: isHov ? "scaleY(1.04)" : "scaleY(1)", transformOrigin: "bottom" }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <div className="seg" style={{ background: "var(--warning-500)", height: `${id}%`,    transition: "height .35s ease-out", borderTopLeftRadius:0, borderTopRightRadius:0 }}></div>
                <div className="seg" style={{ background: "var(--admin-500)",  height: `${m}%`,     transition: "height .35s ease-out" }}></div>
                <div className="seg" style={{ background: "var(--primary-500)",height: `${r}%`,     transition: "height .35s ease-out", borderTopLeftRadius:3, borderTopRightRadius:3 }}></div>
                <span className="lbl">{h.hr}</span>
                {isHov && (
                  <div style={{ position: "absolute", top: 6, left: "50%", transform: "translateX(-50%)", background: "#0F172A", color: "#fff", fontSize: 10, fontFamily: "var(--font-mono)", padding: "4px 8px", borderRadius: 4, whiteSpace: "nowrap", zIndex: 5, boxShadow: "0 2px 8px rgba(0,0,0,.2)" }}>
                    {h.hr}:00 · 🔵 {h.revit}m · 🟣 {h.meeting}m · 🟡 {h.idle}m
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 14, padding: "8px 16px", borderTop: "1px solid var(--border-grid)", fontSize: 10.5, color: "var(--fg-3)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 10, background: "var(--primary-500)", borderRadius: 2 }}></span>Revit work</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 10, background: "var(--admin-500)", borderRadius: 2 }}></span>Meetings</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 10, background: "var(--warning-500)", borderRadius: 2 }}></span>Idle</span>
        </div>
      </div>

      {/* Team + badges */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 8, minHeight: 0 }}>
        <div className="card-bar-shell">
          <div className="card-bar">👥 Team Activity</div>
          <div className="dg">
            <div className="dg-head" style={{ gridTemplateColumns: "32px 100px 100px 1.2fr 90px 90px" }}>
              <span>STS</span><span>USER</span><span>STATE</span><span>PROJECT</span><span>ACTIVE</span><span>IDLE</span>
            </div>
            <div className="dg-body">
              {data.team.map((t, i) => (
                <div
                  key={t.user}
                  className={`dg-row${t.current ? " selected" : ""}${t.meeting ? " meeting" : ""}${t.idleRow ? " idle" : ""}`}
                  style={{ gridTemplateColumns: "32px 100px 100px 1.2fr 90px 90px" }}
                >
                  <span style={{ fontSize: 13, textAlign: "center" }}>{t.sts}</span>
                  <span className="col-name">{t.user}</span>
                  <span className="col-meta">{t.state}</span>
                  <span className="col-meta">{t.project}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--success-500)" }}>{t.active}</span>
                  <span style={{ fontFamily: "var(--font-mono)", color: "var(--warning-500)" }}>{t.idle}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card-bar-shell">
          <div className="card-bar">📊 Today's totals</div>
          <div style={{ padding: 14 }}>
            <div className="act-badges">
              <div className="act-badge" style={{ background: "#E3F2FD" }}>
                <span className="lbl" style={{ color: "#1976D2" }}>Active Revit</span>
                <span className="val" style={{ color: "#1565C0" }}>5.5h</span>
              </div>
              <div className="act-badge" style={{ background: "#F3E5F5" }}>
                <span className="lbl" style={{ color: "#7B1FA2" }}>Meetings</span>
                <span className="val" style={{ color: "#6A1B9A" }}>1.2h</span>
              </div>
            </div>
            <div className="act-badges" style={{ marginTop: 8 }}>
              <div className="act-badge" style={{ background: "#FFF8E1" }}>
                <span className="lbl" style={{ color: "#F57C00" }}>Idle</span>
                <span className="val" style={{ color: "#EF6C00" }}>0.6h</span>
              </div>
              <div className="act-badge" style={{ background: "#E8F5E9" }}>
                <span className="lbl" style={{ color: "#388E3C" }}>Total</span>
                <span className="val" style={{ color: "#2E7D32" }}>7.3h</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
window.TimeTrackingTab = TimeTrackingTab;
