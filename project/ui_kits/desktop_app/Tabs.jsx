// Tabs.jsx — Primary tab nav with bottom-border indicator.
function Tabs({ value, onChange, isAdmin }) {
  const tabs = [
    { id: "profiles", label: "👥 Profiles" },
    { id: "status",   label: "📊 Status"   },
    { id: "history",  label: "📋 History"  },
    ...(isAdmin ? [{ id: "tracking", label: "⏱️ Time Tracking" }] : []),
  ];
  return (
    <div className="tabs" role="tablist">
      {tabs.map(t => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          className={`tab${value === t.id ? " active" : ""}`}
          onClick={() => onChange(t.id)}
        >{t.label}</button>
      ))}
    </div>
  );
}
window.Tabs = Tabs;
