# Tangent BIM Insight — Design System

A living design system extracted from the **Tangent BIM Insight** WPF desktop application
(repo: `bim-cloud/Tangent-BIM-Insight`, branch `main`).

> Note on scope — Tangent BIM Insight is a single Windows desktop product. There is no
> marketing site or mobile companion in this repo, so this design system documents one
> surface: the desktop app. Any new screens (web dashboard, etc.) should be styled to
> match it.

---

## What is Tangent BIM Insight?

Tangent BIM Insight (internally "Autodesk ID Monitor", v2.0) is a Windows desktop tool
built by Tangent Landscape Architecture for their internal BIM operations team. It
runs in the system tray on each designer's workstation and reports back to a Flask
cloud server (`http://141.145.153.32:5000`).

It does five jobs:

1. **Real-time Autodesk login monitoring** — watches `loginstate.json` and flags
   when the same Autodesk ID is in use on multiple machines (license / ID sharing).
2. **Revit project tracking** — detects which `.rvt` files each user has open, with
   version detection and per-project active-time accounting.
3. **Meeting detection** — sniffs Teams / Zoom / Webex processes so meeting time
   is excluded from billable Revit time.
4. **Idle-time tracking** — Win32 `LASTINPUTINFO` polling.
5. **Admin dashboard** — date-pickable activity charts, Excel export, and per-user
   drill-downs gated behind an admin password.

Audience: BIM managers, license admins, and the design leads at Tangent. The tool
is internal and dense — it's an operational console, not a consumer product.

---

## Sources used to build this design system

| What | Where | Notes |
|---|---|---|
| WPF codebase | `github.com/bim-cloud/Tangent-BIM-Insight @ main` | Sole source of truth |
| Theme tokens | `App.xaml` | "Design C — Blue Accent" palette + button styles |
| Main UI | `Views/MainWindow.xaml` (1258×905, 5 tabs) | Header, tabs, datagrids, toolbar chips |
| Onboarding | `Views/FirstTimeSetupWindow.xaml` | Cyan gradient hero card |
| Admin gate | `Views/AdminLoginWindow.xaml` | `#2596BE` accent, lock-emoji |
| Detail drawer | `Views/UserActivityDetailWindow.xaml` | Cyan gradient header + activity badges |
| Charts | `Controls/ActivityChartControl.xaml`, `Controls/ActivityPieChart.xaml` | |
| Logo | `Resources/Tangent_logo.png` | Cyan box + black "T" + black wordmark |
| App icons | `app.ico`, `tray.ico`, `desktop.ico` | Windows icons — copied to `assets/` |

> The reader is **not** assumed to have GitHub access; everything we lifted is in this
> project. Re-import via `github_import_files` from `bim-cloud/Tangent-BIM-Insight` if
> you need to dig deeper.

---

## Index — what's in this folder

```
README.md                       ← you are here (the reference)
SKILL.md                        ← the judgement layer — read before designing
colors_and_type.css             ← all CSS vars (colors, type, radii, shadows, spacing)
assets/
  Tangent_logo.png              ← brand mark (cyan + black)
  app.ico, tray.ico, desktop.ico
preview/
  *.html                        ← 24 per-token cards rendered in the Design System tab
                                  (Type · Colors · Spacing · Components · Brand)
fonts/                          ← (none copied — uses Inter/JetBrains Mono via Google CDN)
ui_kits/
  desktop_app/
    README.md
    index.html                  ← interactive click-thru of the desktop app
    App.jsx · Header.jsx · Tabs.jsx
    ProfilesTab.jsx · StatusTab.jsx · HistoryTab.jsx · TimeTrackingTab.jsx
    Modals.jsx · data.js · kit.css
```

### Where to start

1. **Designing a new screen?** → read `SKILL.md` first (15 min). It's the
   judgement layer: what to do when the system doesn't tell you.
2. **Looking up a color, radius, font size?** → `colors_and_type.css` is the
   one source of truth. Every token has a CSS var.
3. **Need a working component to copy?** → open `ui_kits/desktop_app/index.html`
   and lift the JSX. All four tabs are wired with realistic mock data.
4. **Reviewing the system holistically?** → the project's Design System tab
   shows all 24 cards grouped by category.

---

## Content fundamentals

The product's voice is **operational and terse** — a sysadmin's console, not a
consumer app. Copy is short, action-oriented, and frequently uses **emoji-as-icons
inline with labels** (this is heavy enough that it counts as a brand motif, not a
mistake — see Iconography below).

### Tone & voice
- **Tense:** Imperative for actions ("Refresh", "Export", "Save"), present for state
  ("Connected", "0 active users").
- **Person:** Mostly impersonal / system-voice. The only "you" appears in onboarding
  ("Let's set up your profile", "This will be used to identify you in reports").
  Never "we".
- **Density:** Single-word labels are the default. "Profiles", "Status", "History",
  "Time Tracking". Two words appear only when one would be ambiguous.
- **Casing:**
  - Tab headers / titles: **Title Case** ("Activity Summary", "Project Breakdown").
  - Button labels: **Title Case** with emoji prefix ("🔄 Refresh", "📥 Export").
  - DataGrid column headers: **ALL CAPS**, small, tracked
    ("NAME", "AUTODESK EMAIL", "MACHINE ID").
  - Form labels above fields: **ALL CAPS**, micro-size, tracked
    ("DISPLAY NAME", "PASSWORD").
  - Card-bar titles (the grey strip atop a grouped card): Title Case with emoji
    ("📊 Hourly Activity Breakdown", "👥 Team Activity").

### Phrasing patterns
- **Status strings** are plain English with optional dot/icon prefix:
  "✅ In" / "❌ Out", "🟢 Active", "Connected" / "Disconnected".
- **Empty states** are blunt: "No projects tracked yet" (italic, grey).
- **Errors** are short and red: "Invalid password", "Connection failed".
- **Privacy assurance** when collecting data: "This information is stored locally."
- **Numbers + units** in a single token, no space: `0.0h`, `8.4h`, never "0.0 hours".
- **Time of day** is `HH:mm:ss` 24-hour, never AM/PM. Dates are `yyyy-MM-dd`.

### Specific copy examples (lifted from XAML)

```
"Tangent ID Monitor"                 ← header brand lockup
"v2.0"                               ← version pill
"👋 Welcome!"                        ← onboarding
"Let's set up your profile"
"Please enter your full name"
"This will be used to identify you in reports and dashboards."
"name@tangentlandscape.com"          ← email placeholder
"Continue →"                         ← onboarding CTA
"🔐 Admin Authentication"
"Enter admin password to unlock"
"🔓 Login"
"📊 Activity Summary"
"📁 Project Breakdown"
"🕐 Hourly Breakdown"
"No projects tracked yet"
"Last updated: just now"
"📥 Export Activity"
"🔄 Refresh"
"👥 Profiles"  "📊 Status"  "📋 History"  "⏱️ Time Tracking"
"📁 Project:"  "Active:"  "Inst:"  "Idle:"
```

### Things to avoid in copy
- No marketing hype ("powerful", "AI-powered", "next-gen") — the audience is internal.
- No second-person plural / "we" — there's no team voice.
- No long sentences in the chrome. Anything over ~6 words goes in a tooltip.
- Don't replace the emoji icons with words — they're load-bearing visual rhythm.

---

## Visual foundations

### Backgrounds & surfaces
- **App canvas:** `#F4F6FB` (cool blue-tinted off-white). The detail window uses the
  warmer `#F5F7FA`.
- **Cards:** pure white (`#FFFFFF`) on the canvas, with a 1px `#E8EBF2` border and a
  whisper-soft shadow (`0 1px 4px rgba(0,0,0,0.04)`). Border AND shadow — never one
  alone. Corner radius `12px` for normal cards, `8px` for in-detail cards.
- **No gradients on body surfaces.** Gradients are reserved for two specific places:
  1. **Header bar** — three-stop deep navy `#1E3A5F → #0F2744 → #162D50`, applied
     left-to-right with a subtle vertical drift.
  2. **Onboarding / detail-window hero** — cyan `#00B4D8 → #0096C7`, left-to-right.
- **No textures, no hand-drawn illustrations, no patterns.** This is a chrome-and-glass
  product. Imagery is data, not decoration.

### Color usage
- **Primary action:** `#2563EB` blue, `#1D4ED8` on hover, `#1E40AF` pressed. White
  text. Used on the main "Refresh" / "Save" / "Login" button per panel.
- **Secondary action:** white background, `#334155` text, `#D8DCE6` border. On hover
  the border AND text both turn primary blue, and background fills with `#EBF0FF`.
- **Danger action:** soft pink fill `#FEF2F2`, rose text `#E11D48`, light rose border
  `#FECACA`. On hover it inverts: rose fill, white text.
- **Status colors:** green `#059669` (success / active), rose `#E11D48` (logged out /
  destructive), amber `#D97706` (idle / shared-ID warning), violet `#7C3AED`
  (admin-only features), cyan `#00B4D8` (onboarding / first-run flows).
- **Row tinting** (DataGrid only, not arbitrary lists):
  - Active user row: `#F0FDF4` (success-50)
  - Current user row: `#EBF0FF` (primary-50), bold weight
  - In-meeting row: `#F5F3FF` (admin-50)
  - Idle row / shared-ID row: `#FFFBEB` (warning-50)
  - Hover overlay: `#F8FAFF`
  - Zebra stripe: `#FAFBFE`

### Type
- **Family:** Inter (sans) and JetBrains Mono (mono) — see "Font substitutions" below.
- **Sizes are unusually small** (12 px is the body norm; column headers go to 10 px).
  This is a deliberate dense-console feel. Don't scale up when porting to web — match
  the density.
- **Bold** is used to anchor numerics ("0.0h", session duration). Body weight is 400;
  labels and emphasis are 600. 700 is reserved for hero numbers.
- **Mono** is used for: machine IDs, timestamps in tables, session timers, Revit
  process counts. Anything that's data, not prose.

### Borders & radii
- **Radii ladder:** 4 → 6 → 8 → 10 → 12 px. 4 px is legacy (App.xaml buttons), so
  prefer 6 for buttons / inputs, 8 for in-detail cards, 10 for status strips, and
  12 for top-level cards and modal frames.
- **Pill chips** (status indicators in the header) use `12px` radius, not full-round.
- **Avatars** are perfectly circular (28 px radius on a 56 px square).

### Shadows
- **Card shadow:** `1px depth, 4px blur, 4% opacity`. Almost invisible — it's a
  "lift" not a "drop".
- **Button shadow:** `1px depth, 3px blur, 6% opacity` — only on the primary button.
- **Header shadow:** `2px depth, 8px blur, 12% opacity` — slightly stronger, sits
  under the navy bar.
- **Detail-card shadow:** `2px depth, 8px blur, 15% opacity` — used inside the detail
  window where cards float more.
- **Modal shadow:** `5px depth, 20px blur, 30% opacity` — for the onboarding
  borderless window.

### Hover & press states
- **Buttons:** background darkens one step (primary → primary-dark on hover, deeper
  on press). Secondary buttons gain a colored border + tint instead of a darker
  fill.
- **Tab items:** unselected is grey `#94A3B8`; hover slides to `#334155`; selected
  is primary `#2563EB` with a 2 px primary underline.
- **DataGrid rows:** hover overlays `#F8FAFF`. Selection is `#EBF0FF` background
  with `#0F172A` text (no foreground change — the cell template explicitly resets
  on select).
- **No scale transforms, no lift-on-hover, no shadow growth.** The product is
  rigid; motion is reserved for window-load fade.

### Animation
- **One animation in the entire codebase:** the detail window fades in over 300 ms
  on load (`Opacity 0 → 1`). That's it. No spring physics, no bounces, no
  micro-interactions. Treat motion as "appear / disappear" only.
- Easing isn't specified in the storyboard, so it defaults to linear; if porting,
  use a gentle `ease-out` (cubic-bezier(0.2, 0, 0, 1)).

### Layout rules
- **Density:** padding scale runs 6 / 8 / 10 / 12 / 14 / 16 / 20. The header is
  18 px horizontal; card padding is 15 px (or 12 px for compact card bars).
- **Card-bar pattern:** grouped cards have a top strip in `#EEF1F8` (12 px padding),
  with the title in 11 px semibold `#64748B`, then the content area below. The card
  itself is white. Corner radius is `12px,12px,0,0` on the strip, `12px` on the
  outer card.
- **Header bar:** fixed at 52 px tall. Logo + brand at left, status pills centered,
  admin / web-dashboard / update buttons right. The status pills inside the header
  use the dark-navy chip styling (`#1A3050` fill, `#1F3A5A` border, light-blue
  text), NOT the white-card styling — they're "on dark".
- **Footer status bar:** 28 px tall, last in the grid.
- **No fixed/sticky elements** other than the header and footer. Tabs scroll as
  one unit beneath them.

### Transparency & blur
- **Used once:** the FirstTimeSetupWindow is `WindowStyle=None` +
  `AllowsTransparency=True` so the rounded white corners can show through. The
  inner `Border` is opaque white with a strong drop-shadow.
- **No backdrop-filter blur.** No frosted-glass surfaces. No translucent panels.

### Imagery
- **No photography in the product.** The only image is the Tangent logo.
- Imagine future imagery as **flat, technical, blueprint-aware** — line drawings,
  isometric site plans, Revit-style elevations. Avoid lifestyle photos or 3D
  hero renders.

### "On dark" surfaces (header + dark navy)
- Header chips: `#1A3050` fill, `#1F3A5A` border.
- Header text: `#8EAEC8` for body, `#5EAFD6` for the version pill, `#5A7A96` for
  the secondary "Cloud" status.
- Status dots on dark: green `#34D399`, rose `#F87185` — note these are LIGHTER
  than the on-light versions.

### Don'ts (from this codebase, not invented)
- Don't use emoji-only on light cards as decoration — emoji here is always inline
  with text (button label, tab label, card-bar title).
- Don't introduce purple as a brand color. Violet is admin-flavored only.
- Don't use the cyan brand color (`#29ABE2`) for action buttons — that's logo-only.
  Action blue is `#2563EB`.
- Don't drop the 1 px card border — the shadow alone isn't enough at the 4 % opacity
  used.

---

## Iconography

This is the most opinionated part of the brand: **emoji are the icon system.** Every
button, tab header, card-bar title, and status indicator in the WPF app uses a
Unicode emoji as its icon. There is no SVG sprite, no icon font (e.g. FontAwesome /
Material), no PNG icon set committed in the repo. The only raster image is the
Tangent logo.

### Inventory of emoji used (from MainWindow.xaml + sub-windows)

| Emoji | Used for |
|---|---|
| 👥 | Profiles tab, Team Activity card |
| 📊 | Status tab, Activity Summary, Hourly Activity |
| 📋 | History tab |
| 📁 | Projects tab, Project Breakdown, "Project:" label |
| ⏱️ | Time Tracking tab |
| 🔄 | Refresh button (universal) |
| 📥 | Export buttons |
| 📤 | Upload / outgoing |
| 💾 | Save button |
| ➕ | Add / new |
| 🗑️ | Delete / clear |
| 🔐 | Admin authentication header |
| 🔓 | Login button |
| 🔒 | Locked / admin-required hint |
| 🌐 | Web dashboard launcher |
| ⬆️ | Update available |
| 📅 | Date picker prefix |
| 📄 | Revit project pill |
| 🕐 | Hourly breakdown |
| 👋 | Welcome / onboarding |
| ✅ | Logged in |
| ❌ | Logged out |
| 🟢 | Active status badge |
| ↩️ | Reset / undo |

### Rules for using emoji-as-icons
1. **Always inline with a text label.** Never emoji-alone on a button (the tray /
   web-dashboard tiny buttons are the only exceptions; both have tooltips).
2. **Emoji goes BEFORE the text**, separated by a single space: `🔄 Refresh`,
   `📊 Hourly Activity Breakdown`.
3. **Status dots** (🟢 ✅ ❌) can stand alone in tight cells (DataGrid Sts column).
4. **Don't substitute** — once a verb has an emoji, that pairing is fixed across the
   product. "Refresh" is always 🔄, "Export" is always 📥.

### When emoji aren't enough
- The status pills in the header use a 6 px filled `<Ellipse>` (a colored dot) as
  their icon, not an emoji. Use a `<span>` or pseudo-element circle on web.
- The avatar in the user-detail window is a circle filled with white containing
  the user's two-letter initials in the brand cyan. That's the only "drawn" icon.
- Charts (`ActivityChartControl`, `ActivityPieChart`) are custom-drawn — not
  iconographic. They sit inside cards with normal card-bar titles.

### Substitution policy
The codebase **has no SVG / icon font** to copy. We deliberately do **not** import
Lucide / Heroicons / Material as a substitute — emoji is the brand. If a designer
needs a glyph that isn't already in the inventory above, they should either:
- pick a closely-related emoji from the standard Unicode set, **OR**
- add it to the inventory in this README before shipping.

If the user later asks for an SVG icon set (e.g. for a web port where emoji
rendering is inconsistent across platforms), flag it and propose a concrete swap
table. Don't silently introduce one.

---

## Font substitutions

The XAML files do **not** specify a `FontFamily`, so they inherit the system default
on Windows — **Segoe UI** for all text and **Consolas** for the mono columns
(`<Setter Property="FontFamily" Value="Consolas"/>` is set explicitly on machine-id
and timer cells).

For web/HTML rendering we substitute:
- **Inter** for Segoe UI (Google Fonts, weights 400/500/600/700)
- **JetBrains Mono** for Consolas (Google Fonts, weights 400/500/600)

> **⚠ Substitution flag:** if the user wants pixel-perfect parity with the desktop
> app, please provide Segoe UI / Consolas font files (these aren't redistributable
> via Google Fonts). Otherwise Inter / JetBrains Mono is the closest match for
> proportions and stroke contrast.

---

## Index of preview cards (Design System tab)

Every card is a small HTML file in `preview/` registered into the Design System tab,
grouped by Type / Colors / Spacing / Components / Brand. See `preview/` for sources.

---

## Iterating

This system was built from a single read of the WPF source. Likely gaps the user
should review:
- **Charts** — `ActivityChartControl` is custom-drawn; we have not codified its
  bar / axis / legend tokens here. Add a "Charts" group if the user wants.
- **Print / Excel export styling** — the app exports XLSX; this is out of scope
  for visual design.
- **Localization** — all strings are English; no RTL guidance.
