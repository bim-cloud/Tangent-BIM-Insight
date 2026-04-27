// HistoryTab.jsx — Tab 3: activity log DataGrid + footer actions.
function HistoryTab({ isAdmin }) {
  const history = window.KIT_DATA.history;
  const evtBg = {
    LOGIN:         "var(--success-50)",
    LOGOUT:        "var(--danger-50)",
    ID_SHARED:     "var(--warning-50)",
    ID_SWITCHED:   "var(--warning-50)",
    PROJECT_OPEN:  "var(--primary-50)",
    PROJECT_CLOSE: "#fff",
    MEETING_START: "var(--admin-50)",
  };
  const evtColor = {
    LOGIN: "var(--success-500)",
    LOGOUT: "var(--danger-500)",
    ID_SHARED: "var(--warning-500)",
    ID_SWITCHED: "var(--warning-500)",
    PROJECT_OPEN: "var(--primary-500)",
    PROJECT_CLOSE: "var(--fg-3)",
    MEETING_START: "var(--admin-500)",
  };
  return (
    <div className="tab-grid" style={{ gridTemplateRows: "auto 1fr 44px", height: "100%" }}>
      <div className="toolbar">
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--primary-500)" }}>Activity Log</span>
        <button className="btn btn-primary" style={{ marginLeft: 16 }} onClick={() => flashToast("🔄 Refreshed")}>🔄 Refresh</button>
      </div>

      <div className="card-bar-shell">
        <div className="dg">
          <div className="dg-head" style={{ gridTemplateColumns: "150px 130px 140px 200px 200px 1fr" }}>
            <span>TIMESTAMP</span><span>EVENT</span><span>PERSON</span>
            <span>AUTODESK EMAIL</span><span>PREVIOUS EMAIL</span><span>MACHINE</span>
          </div>
          <div className="dg-body">
            {history.map((h, i) => (
              <div
                key={i}
                className="dg-row"
                style={{
                  gridTemplateColumns: "150px 130px 140px 200px 200px 1fr",
                  background: evtBg[h.evt] || "#fff",
                }}
              >
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-2)" }}>{h.ts}</span>
                <span style={{ fontWeight: 600, color: evtColor[h.evt] }}>{h.evt}</span>
                <span className="col-name">{h.person}</span>
                <span className="col-meta" style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{h.email}</span>
                <span className="col-meta" style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{h.prev || "—"}</span>
                <span className="col-mono">{h.machine}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 6 }}>
        <button className="btn btn-primary" onClick={() => flashToast("📥 Exported history.xlsx")}>📥 Export</button>
        {isAdmin && (
          <button className="btn btn-danger" onClick={() => flashToast("🗑️ Clear confirmation")}>🗑️ Clear</button>
        )}
      </div>
    </div>
  );
}
window.HistoryTab = HistoryTab;
