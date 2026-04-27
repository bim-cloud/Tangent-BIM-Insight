// ProfilesTab.jsx — Tab 1: profile list + edit-drawer (admin gated).
function ProfilesTab({ isAdmin }) {
  const [profiles, setProfiles] = React.useState(window.KIT_DATA.profiles);
  const [selectedId, setSelectedId] = React.useState(profiles[0].id);
  const selected = profiles.find(p => p.id === selectedId) || profiles[0];

  const [editName,  setEditName]  = React.useState(selected.name);
  const [editEmail, setEditEmail] = React.useState(selected.email);
  const [editPwd,   setEditPwd]   = React.useState("");

  React.useEffect(() => {
    setEditName(selected.name);
    setEditEmail(selected.email);
    setEditPwd("");
  }, [selectedId]);

  const save = () => {
    setProfiles(profiles.map(p => p.id === selectedId
      ? { ...p, name: editName, email: editEmail }
      : p
    ));
    flashToast("💾 Profile saved");
  };

  return (
    <div className="tab-grid" style={{ gridTemplateColumns: "1fr 340px", gridTemplateRows: "auto 1fr", height: "100%" }}>
      {/* Toolbar */}
      <div style={{ gridColumn: "1 / 2", display: "flex", gap: 8 }}>
        <button className="btn btn-primary"   onClick={() => flashToast("🔄 Refreshed")}>🔄 Refresh</button>
        <button className="btn btn-secondary" onClick={() => flashToast("📊 Exported users.xlsx")}>📊 Export</button>
      </div>

      {/* Grid */}
      <div className="card-bar-shell" style={{ gridColumn: "1 / 2", gridRow: "2 / 3", borderRadius: "var(--radius-2xl)" }}>
        <div className="dg">
          <div className="dg-head" style={{ gridTemplateColumns: "1.6fr 2.2fr 90px" }}>
            <span>NAME</span><span>AUTODESK EMAIL</span><span>STATUS</span>
          </div>
          <div className="dg-body">
            {profiles.map((p, i) => (
              <div
                key={p.id}
                className={`dg-row${selectedId === p.id ? " selected" : ""}${p.active ? " active" : ""}${i % 2 ? " zebra" : ""}`}
                style={{ gridTemplateColumns: "1.6fr 2.2fr 90px" }}
                onClick={() => setSelectedId(p.id)}
              >
                <span className="col-name">{p.name}</span>
                <span className="col-meta">{p.email}</span>
                <span className={p.active ? "col-status-in" : "col-status-out"}>
                  {p.active ? "✅ Active" : "❌ Inactive"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Drawer */}
      <div className="card" style={{ gridColumn: "2 / 3", gridRow: "1 / 3", display: "flex", flexDirection: "column", gap: 12 }}>
        {!isAdmin && (
          <div style={{ fontSize: 11, fontStyle: "italic", color: "var(--fg-4)" }}>
            🔒 Admin access required
          </div>
        )}
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--primary-500)" }}>Edit Profile</div>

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

        <div style={{ display: "flex", gap: 6, marginTop: "auto" }}>
          <button className="btn btn-primary"   disabled={!isAdmin} onClick={save}>💾 Save</button>
          <button className="btn btn-secondary" disabled={!isAdmin} onClick={() => flashToast("➕ New profile draft")}>➕ Add</button>
          <button className="btn btn-danger"    disabled={!isAdmin} onClick={() => flashToast("🗑️ Delete confirmation")}>🗑️ Delete</button>
        </div>
      </div>
    </div>
  );
}
window.ProfilesTab = ProfilesTab;
