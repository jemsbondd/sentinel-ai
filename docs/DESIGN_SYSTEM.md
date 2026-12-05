# Sentinel AI design system (UI v2)

Source of truth: `apps/web/app/theme.css` (tokens), `apps/web/app/globals.css` (components), `apps/web/app/viz/` (charts).

## Principles
- Components read **semantic tokens only**; a theme is a set of token values. No component hard-codes a colour.
- Restrained: 6 px radius, 1 px borders, no glow, no decorative animation (the only motion is a loading shimmer, disabled under `prefers-reduced-motion`).
- Every data panel states **what its data is** (Live / Synthetic / Demo / Not collected / Planned), **where it came from** and **when**.
- Missing capability is shown as an explicit, dashed "Planned" or "Not collected" panel. Numbers are never invented.

## Tokens
`--bg --bg-2 --surface --surface-2 --border --border-strong --text --text-2 --accent --accent-2 --accent-contrast --c-critical --c-high --c-medium --c-healthy --c-info --c-muted --focus --shadow --radius --font --mono`

## Themes
`cyber-dark` (default, palette from the product brief) · `cyber-blue` · `cyber-green` · `cyber-purple` · `graphite` · `enterprise-light` · `oled-black` · `command-center` (root font ×1.25, ×1.5 above 1920 px; reset on narrow screens).
`scripts/preferences.test.mjs` verifies every theme exists and meets WCAG AA contrast (4.5:1) for text, secondary text and accent pairs.

## Experience modes vs. security
Modes (`easy | professional | expert`) change layout, density, vocabulary and navigation only. They are stored in the `sentinel_mode` cookie (no secret, no authority). Authorization is decided by the backend from the session token on every request; the shell shows the server-reported role (`Admin`/`Viewer`) so users can see the mode does not change it.

## Adding a theme / language
- Theme: add the id to `themes` in `preferences.ts`, a block to `theme.css`, a label in `ui-copy.ts`. Tests fail until all three exist.
- Language (e.g. Russian): add `"ru"` to `locales` in `messages.ts`; the compiler lists every missing dictionary entry (`ui-copy.ts`, `messages.ts`, `inventory.ts`, `monitoring-copy.ts`); `scripts/i18n.test.mjs` verifies key parity and `{placeholder}` preservation.

## Components
Shell (`shell/`): collapsible searchable sidebar with favourites and recents, mode/theme/language controls, notification centre (real open alerts), Copilot side panel (honest "not connected" state), fullscreen, role chip, platform-readiness indicator, Ctrl/⌘+K command palette (pages, mode/theme actions, debounced + cancellable device search through `/api/search`).
Dashboards (`dashboards/`): `Widget`, `Kpi`, `Unavailable`, `Frame`, `MiniTopology`. Charts (`viz/Charts.tsx`): Sparkline, Donut, Gauge, TimeBars, StatusGrid, Bar — dependency-free SVG with accessible names.

## Data states
`api.ts` returns `ok | unauthorized | forbidden | error | offline`; widgets add `empty | partial | stale`. Loading uses route `loading.tsx` skeletons. Demo data exists only on the signed-out preview and is labelled.
