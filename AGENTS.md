# Gigachad Agenda — agent guide

## Stack
- SPA (no SvelteKit): Svelte `^5.0.0` + Vite `^6.0.0` + `@sveltejs/vite-plugin-svelte ^5.0.0`; Node `>=20`; app `22.0.0`, ESM.
- Deps: `@fontsource-variable/{fraunces,bricolage-grotesque,jetbrains-mono} ^5.0.0` (self-hosted, precached).
- Scripts: `dev|build|preview` = Vite; `test` = `node --test test/*.test.js` (no runner/framework).
- PWA offline: `public/sw.js` stamped at build by `precache()` in `vite.config.js` (target `es2022`); registered only in prod.
- Deploy: Vercel static (`vercel.json`: build `vite build`, out `dist/`; immutable `/assets/`, no-cache `/sw.js`,`/manifest.json`).
- No backend/network runtime; strict CSP in `index.html` (`default-src 'self'`).

## Key tree
```
index.html            # CSP, theme bootstrap, /src/main.js entry
vite.config.js        # svelte() + precache SW plugin
vercel.json           # cache headers only
public/               # manifest.json (share_target), sw.js, icons, robots.txt
src/main.js           # fonts, app.css, mount, init, SW register
src/App.svelte        # shell: tabs/views, overlays, keyboard/swipe/history
src/app.css           # tokens, 4 OKLCH palettes, Liquid Glass materials/springs, shared primitives (component CSS in .svelte)
src/lib/logic.js      # PURE date/data logic: validation, streaks, search, backups
src/lib/store.svelte.js # single reactive `app` $state + all mutating actions/persistence
src/lib/focus.svelte.js # focus timer wiring; audio.js chime; backgrounds.js Cache Storage; actions.js modal trap
src/components/       # Header,Tabs,Month/Week/Routines/Look/Backup/Stats views; DayModal,CommandPalette,ConfirmDialog,Focus,Toasts,Icon
test/logic.test.js, test/new-api.test.js  # node:test, logic.js only
DESIGN.md PRODUCT.md README.md  # design system / product+compat contract / run guide
```

## Architecture & design conventions
- Layering: `logic.js` pure & unit-testable (no DOM/framework) → `store.svelte.js` holds only `app` state; components read it, actions mutate+persist. No other state stores.
- Persistence: localStorage keys `routine_cal_data_v1`, `gigachad-agenda-prefs-v1`, `gigachad-agenda-backup-nudge-v1`; debounced save, cross-tab sync, corrupt data copied to `*_corrupt`/`*_pre-clean`/`*_conflict` before overwrite — never silently destroy history.
- Compatibility (hard, v20→v22): storage keys, backup `format=gigachad-agenda-backup version:1` (+optional `excused`), background/share caches unchanged; older backups import.
- Domain: routines generate tasks per weekday; task states cycle open→done→excused; excused excluded from totals/streaks; `restRange` ≤120 days, undo removes only added marks.
- Untrusted data (storage/import) always through `clean()`/`parseBackup()`; limits: backup ≤5MB, bg ≤12MB, title ≤120, note ≤500 chars.
- UI: one accent/palette via CSS vars only — never hardcode palette colours; palettes swap `data-theme` (Ink default/Aurora/Ember/Paper-light). Liquid Glass via `--mat-*`/`--glass-*` in `src/app.css`, translucent only in `@supports` (backdrop-filter std+`-webkit-` and `color-mix`; else solid; `prefers-reduced-transparency`→solids+`--glass-*` none; print: no glass, `.sheetbg` hidden). With a background image the sheet is NOT opaque: `.app.hasbg .sheetbg` uses `--mat-sheet-img`/`--glass-veil-img` (declared only inside a `color-mix` `@supports`, solid `var()` fallback) and the photo renders at `--bg-image-opacity` = 1 − dim/100 (default .74); these two are the one documented exception — never forced solid under `prefers-reduced-transparency`. Blur only on whitelisted outer layers (`.sheetbg`, header, mobile floating pill dock in Tabs, pop, thick dialog cards, toast, fpill, ftoday); scrims `--scrim-glass` fill only, no blur of their own; dragging Routines row no blur; `.sheetbg` sibling sheet-glass layer, not ancestor of `fixed` (glass active: single `.sheetbg` edge; fallback: `.app` border); radii `--r-xl`/`--r-pill` outer, dense data unrounded (month cells 0, heatmap ≤6px); month grid = 1px cell borders on transparent containers (cells 30% `--bg`, `.cell.out .d` .65); springs `--spring-out/soft`+`--dur-*`, press scale on primitives; dashed=provisional/excused, solid=recorded; shadows only floating layers.
- Type: Fraunces=dates/headings/figures, Bricolage=UI/body, JetBrains Mono=`tabular-nums` for all changing numbers (DESIGN.md).
- A11y: keyboard-complete, 2px accent `:focus-visible`, modal focus trap (`actions.js`), `prefers-reduced-motion/transparency`, ≥44px touch on ≤700px; breakpoints 700/980px.

## Status / pending
- Git: branch `alpha` @ `9bc99cd` "design: modernize interface with Liquid Glass materials" (from `main`@`5681e38` "merge testing"; also `testing`@`271febb`, `master`@`b185ab7`). Liquid Glass is committed there. Background-image visibility work (real dimming, sheet-over-image tokens, month grid borders, LookView/DESIGN.md sync) sits uncommitted in the working tree: diff bounded to `src/app.css`, `src/App.svelte`, `src/components/{MonthView,LookView}.svelte`, `DESIGN.md` (+this file); logic/persistence/storage keys/backup format/CSP/print untouched, no new deps or CSS outside `app.css`/components.
- Tests: `test/*.test.js` on `logic.js` (streaks, excused/rest, backups, palette parsing) — `npm test` 14/14 + `npm run build` green; run `npm test`.
- Pending: none explicit — no TODO/FIXME in code, no roadmap/TODO section in README/PRODUCT/DESIGN. Do not invent any.
