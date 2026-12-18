# Gigachad Agenda — agent guide

## Stack
- SPA (no SvelteKit): Svelte `^5.0.0` + Vite `^6.0.0` + `@sveltejs/vite-plugin-svelte ^5.0.0`; Node `>=20`; app `22.0.0`, ESM.
- Deps: `@fontsource-variable/{fraunces,bricolage-grotesque,jetbrains-mono} ^5.0.0` (self-hosted, precached).
- Scripts: `dev|build|preview` = Vite; `test` = `node --test test/*.test.js` (no runner/framework).
- PWA offline: `public/sw.js` stamped at build by `precache()` in `vite.config.js` (target `es2022`); registered only in prod.
- Deploy: Vercel static (`vercel.json`: build `vite build`, out `dist/`; immutable `/assets/`, no-cache `/sw.js`,`/manifest.json`; global security headers: CSP + `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`).
- No backend/network runtime; strict CSP in `index.html` (`default-src 'self'`).

## Key tree
```
index.html            # CSP, theme bootstrap, /src/main.js entry
vite.config.js        # svelte() + precache SW plugin
vercel.json           # cache headers + global security headers (CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy)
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
- UI: one accent/palette via CSS vars only — never hardcode palette colours; palettes swap `data-theme` (Ink default/Aurora/Ember/Paper-light). Liquid Glass via `--mat-*`/`--glass-*` in `src/app.css`, translucent only in `@supports` (backdrop-filter std+`-webkit-` and `color-mix`; else solid; `prefers-reduced-transparency`→solids+`--glass-*` none; print: no glass, `.sheetbg` hidden); exception `--mat-cell-hover`: its own `color-mix` oklch+oklab `@supports` (no backdrop-filter) gives `--surface` 28% / `--surface-2` 34% Paper, fallback `--surface`, solid under `prefers-reduced-transparency`, no print token. With a background image the sheet is NOT opaque: `.app.hasbg .sheetbg` uses `--mat-sheet-img`/`--glass-veil-img` (declared only inside a `color-mix` `@supports`, solid `var()` fallback) and the photo renders at `--bg-image-opacity` = 1 − dim/100 (default .74); these two are the one sheet-stack exception — never forced solid under `prefers-reduced-transparency`. Blur only on whitelisted outer layers (`.sheetbg`, header, mobile floating pill dock in Tabs, pop, thick dialog cards, toast, fpill, ftoday); scrims `--scrim-glass` fill only, no blur of their own; dragging Routines row no blur; `.sheetbg` sibling sheet-glass layer, not ancestor of `fixed` (glass active: single `.sheetbg` edge; fallback: `.app` border); radii `--r-xl`/`--r-pill` outer, dense data unrounded (month cells 0, heatmap ≤6px); month grid = 1px cell borders on transparent containers — no fill on `.dow span`, `.cell` or `.cell.out` (0% extra; calendar text inherits the sheet stack, DESIGN.md:203 floor applies literally), `.cell.out .d` .65; month cell hover only = `--mat-cell-hover` + `--line-2` rule under `@media (hover: hover)` (cell base carries no token); week cards transparent with 1px rules per edge, no `.wgrid` plate; springs `--spring-out/soft`+`--dur-*`, press scale on primitives; dashed=provisional/excused, solid=recorded; shadows only floating layers.
- Type: Fraunces=dates/headings/figures, Bricolage=UI/body, JetBrains Mono=`tabular-nums` for all changing numbers (DESIGN.md).
- A11y: keyboard-complete, 2px accent `:focus-visible`, modal focus trap (`actions.js`), `prefers-reduced-motion/transparency`, ≥44px touch on ≤700px; breakpoints 700/980px.

## Status / pending
- Git: branch `alpha` @ `c15ee65` "design: make the custom background image visible and legible". Fase 2 aplicada y verificada: `public/sw.js` (`receiveShare`: valida `req.mode === 'navigate'`, `Content-Type: multipart/form-data`, `Sec-Fetch-Site` ∈ {same-origin, none, ausente}, rechaza `Content-Length > 5.5 MB` antes de parsear; tope 5 MB; claves/share-target intactos), `vercel.json` (cabeceras de seguridad globales: CSP idéntica a la meta de `index.html` + `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`), `src/lib/logic.js` (`streaks` un pase por día; `breakdown` indexa `completions` en un solo pase; id `routine:a:b:<fecha>` atribuido solo a `a:b`, no doble bajo `a`), vistas (`MonthView`/`StatsView` `dayStat` una vez por día/celda, días futuros del heatmap sin calcular; `RoutinesView` mide rects una vez en `down()` no en cada `pointermove`), `src/lib/focus.svelte.js` (tick 250→500 ms), `src/lib/store.svelte.js` (conflicto entre pestañas: no sobrescribe `_conflict`, sufijo `-${stored}` si existe). Contratos duros sin cambios: claves localStorage, backup `version:1`, caché de fondos, share-target, CSP meta de `index.html`, tokens de `DESIGN.md`.
- Tests: `test/*.test.js` (14 originales + 13 en `test/perf-refactor.test.js`) sobre `logic.js` — `npm test` 27/27 + `npm run build` OK (51.75 kB gzip JS); `git diff --check` limpio; review aprobado sin bloqueadores. No hay `tsc`/lint: verificación = `npm test` + `npm run build`.
- Pending: medición de rendimiento en hardware objetivo (Intel HD 4600 / 8 GB / móviles 4 GB: cambio de mes, tab con fondo, foco corriendo). Presupuesto propuesto: sin tarea de main thread >100 ms. Si falla, bajar blur en `@media (max-width:700px)` en `src/app.css:333-334` y sincronizar `DESIGN.md:213-214`. Share target: confirmar `Sec-Fetch-Site: none` en el share real del SO.
