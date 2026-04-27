# SKILL.md — Tangent BIM Insight Design System

> **Read this entire file before designing anything for Tangent.** It captures
> hard-won lessons about how this product looks, sounds, and behaves. The
> README is the reference; SKILL.md is the **judgement layer** that tells you
> when to break the rules.

## What you are designing for

Tangent BIM Insight is **internal IT software** for a landscape-architecture
practice. The audience is two people:

1. **The IT admin** — wants the truth, fast. Cares about anomalies (shared IDs,
   idle users, mismatched sessions). Will sit on this app for 5 hours a day.
2. **The architect** — sees this app once at onboarding, then forgets it
   exists. The only screen they ever return to is "what license am I on."

Design for **(1)**. Don't dilute the dashboard for casual users who aren't
there. The casual surface is the cyan welcome modal — keep it warm and short.

## The visual DNA in one sentence

**A WPF Windows app dressed in 2026 design tokens.** Dense data, Windows-y row
selection, navy command bar, and emoji-as-icons. The polish is in **restraint**,
not in extra ornament.

## Things that will tempt you — and what to do instead

| Temptation | Why it feels right | Why it's wrong here | Do this instead |
|---|---|---|---|
| Replace emoji with Lucide / Phosphor SVGs | Cleaner, more "designed" | Emoji **is the brand**. The Python dashboard, the WPF app, and the Word docs all use them. Swapping breaks recognition. | Keep emoji. If you need a custom mark, use it *alongside* the emoji, not instead. |
| Add a sidebar nav | More room, "modern SaaS" feel | This is a 4-tab app. A sidebar gives 4 dead pixels of nav for 1200 px of content. | Stay with horizontal tabs. Bottom-border indicator only. |
| Round everything to 16 px | Friendlier | Cards = 12 px. Buttons = 6 px. Inputs = 6 px. Pills = 5 px / 16 px (true pills only). The hierarchy *is* the rhythm. | Use the Radii Ladder card. Don't go above 12 px on any rectangle. |
| Soft pastel chart colors | Calm, modern | The chart's whole job is to flag anomalies (idle, shared, meeting). Pastels hide the signal. | Stay with `--primary-500` / `--admin-500` / `--warning-500` at full saturation. |
| Replace the navy header with a white one | Lighter, more "Notion" | The navy is the only place the app says "I'm a system tool, take me seriously." | Keep navy. The 3-stop gradient is intentional — flat navy looks dead. |
| Add a dark mode | Looks premium in screenshots | The product has no dark mode in WPF, no infrastructure for it, and the IT admin uses this in a daylit office. | Don't ship one. If asked, propose it as a future phase. |
| Animate everything on load | Feels alive | Data tables that animate row-by-row are unreadable when you're scanning for an anomaly. | Animate **transitions** (tab change, modal open, chart bar grow). Never animate row appearance in a data grid. |
| Use Inter | Safe choice | We *are* using Inter as fallback, but Segoe UI is the canonical choice — it matches the WPF parent app on Windows. | Keep `--font-sans: "Segoe UI", "Inter", system-ui`. Don't reorder. |

## The DataGrid is the heart of the app

Three of the four tabs are a DataGrid. Get this one component right:

- **Row tints carry meaning.** Don't tint a row "for visual interest." A user
  trained on this app reads tint as state: green = active, yellow = idle/shared,
  purple = in-meeting, blue = current user, red ≈ never used. If you tint
  decoratively, you destroy the language.
- **Selection is bold + 50-tint background, not a border.** Borders fight the
  grid lines; background tint blends.
- **Mono font for IDs only.** `MACHINE-XYZ`, timestamps, durations. Names and
  emails stay in Segoe.
- **Status emoji + word.** `✅ In`, never just `✅` and never just `In`.
  The emoji is the visual scan layer; the word is the screen-reader layer.
- **Never put more than 8 columns in view.** If you need more, use a drawer
  or expand-row. The Status tab's 8 columns is the ceiling, not the target.

## Copy voice

- **Status messages:** terse, present tense, factual. "Connected," "Logged
  out," "Refreshed." No "Successfully…" or "We've…"
- **Errors:** what, then why, then how to fix — in that order. "Cannot save —
  email already in use. Try a different email."
- **Confirmation buttons:** **always start with the verb-emoji.** `🔄 Refresh`,
  `💾 Save`, `🗑️ Delete`. Never `OK` / `Cancel` alone.
- **Numbers:** always mono-fonted, always padded (`02:14:08`, never `2:14:8`).

## When to add motion

Add motion when it answers a question:

- **"Did my click register?"** → 80 ms button scale-down on `:active`.
- **"What just changed?"** → 280 ms fade + 4 px slide on tab body swap.
- **"Where did the modal come from?"** → 250 ms scale-from-94% pop.
- **"Did the chart update?"** → 350 ms height ease on bar segments.

Do **not** add motion when:

- A row appears in a grid (it's data, not a feature).
- The user is scrolling (parallax, fade-on-scroll, etc. are nausea).
- The app loads (no splash animation; show data immediately).

## When to break the system

You may break the system if and only if:

1. **The data demands it.** A new chart type genuinely needs a color outside
   the palette → use it, but pick from the same hue family at L≈55%.
2. **An accessibility audit fails.** WCAG AA contrast trumps brand fidelity.
3. **The user explicitly asks for a one-off.** "Make this report look like a
   government form" — fine, but mark it `<!-- off-system -->` so it's flagged
   in review.

Otherwise: **the system always wins.** A boring screen that follows the system
is more valuable than a beautiful screen that fragments it.

## Checklist before shipping a new screen

- [ ] Header bar is exactly 52 px and uses the 3-stop navy gradient
- [ ] Footer is exactly 28 px
- [ ] Every button starts with an emoji
- [ ] Every label is UPPERCASE 10 px / 600 / `--fg-3`
- [ ] Numbers / IDs / timestamps are in JetBrains Mono
- [ ] DataGrid uses `--bg-header` for the head, never accent color
- [ ] Cards have 12 px outer radius, 1 px `--border`, `--shadow-card`
- [ ] Admin-only controls show `🔒 Admin access required` when locked, not just disabled
- [ ] No animation on row render
- [ ] Tab change uses `kit-fade-in` (4 px slide + opacity, 280 ms)
- [ ] Spot-check on 1280×800 (smallest supported window)

## What "premium enterprise" means in this product

Not: gradients, glassmorphism, chunky 3D illustrations, Stripe-style hero
type. **Premium here means:**

- **Density without clutter** — every pixel has a job
- **Predictable motion** — same easing curve, same duration buckets, every time
- **Honest data** — never fake a count, never round a duration
- **Visible state** — the user always knows what's selected, what's loading,
  what's stale, what's admin-locked
- **Forgiving paths** — every destructive action confirms; every async action
  shows a toast on success and a banner on failure

That's the bar. Hold it.
