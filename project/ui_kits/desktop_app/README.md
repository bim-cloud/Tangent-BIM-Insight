# Desktop App UI Kit — Tangent BIM Insight

A click-thru recreation of the WPF Autodesk ID Monitor (`Views/MainWindow.xaml`)
running in a faux desktop window. JSX components mirror the XAML structure
1-to-1 where reasonable.

## Files

- `index.html` — entry point. Loads React + Babel, mounts `<App/>`.
- `App.jsx` — composes the screens with simple state (tab + admin login).
- `Header.jsx` — navy gradient header bar with logo + status chips.
- `Tabs.jsx` — primary tab nav.
- `ProfilesTab.jsx` — Tab 1: list + edit-profile drawer.
- `StatusTab.jsx` — Tab 2: current-sessions DataGrid.
- `HistoryTab.jsx` — Tab 3: activity log DataGrid.
- `TimeTrackingTab.jsx` — Tab 4: session strip + chart + team table.
- `Modals.jsx` — Admin login + onboarding (cyan-gradient).
- `data.js` — fake users / sessions / activity / projects.
- `kit.css` — shared kit styles (DataGrid, buttons, etc.) layered over `colors_and_type.css`.

## What's faithful vs simplified

**Faithful (lifted from XAML):**
- Color tokens (every hex matches `App.xaml` + `MainWindow.xaml`)
- Layout: 52 px header, 28 px footer, tab underline indicator, card-bar pattern
- Emoji-as-icons everywhere
- DataGrid row tinting by state (current user, idle, in-meeting, shared-ID)
- Header navy gradient, onboarding cyan gradient

**Simplified (mock):**
- Charts are skipped (custom-drawn in WPF; would need recreation)
- No real backend / Flask server
- "Save" / "Delete" / "Export" are no-ops
- Window chrome is placeholder (no real OS frame)

## Open the kit
`index.html` mounts to a 1258×840 viewport — drop into `done()` to view.
