const TAB_DEFS = [
  { id: 'profiles', label: '👥 Profiles' },
  { id: 'status',   label: '📊 Status'   },
  { id: 'history',  label: '📋 History'  },
  { id: 'tracking', label: '⏱️ Time Tracking', adminOnly: true },
];

export default function Tabs({ value, onChange, isAdmin }) {
  const tabs = TAB_DEFS.filter(t => !t.adminOnly || isAdmin);
  return (
    <div className="tabs" role="tablist">
      {tabs.map(t => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          className={`tab${value === t.id ? ' active' : ''}`}
          onClick={() => onChange(t.id)}
        >{t.label}</button>
      ))}
    </div>
  );
}
