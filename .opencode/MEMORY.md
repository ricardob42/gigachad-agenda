# Memoria ligera — Gigachad Agenda (docs)

## Contratos duros v20→v22 (sin cambios)
- Claves localStorage: `routine_cal_data_v1`, `gigachad-agenda-prefs-v1`, `gigachad-agenda-backup-nudge-v1`.
- Backup: `format=gigachad-agenda-backup version:1` (+ opcional `excused`); imports antiguos sin cambios.
- Caché de fondos y share-target inalterados; CSP meta de `index.html` inalterada.
- Tokens de `DESIGN.md` (paleta, `--mat-*`, `--glass-*`, month grid 1px, etc.) sin cambios.
- `restRange` ≤120 días; excused excluido de totales/streaks; backup ≤5MB; bg ≤12MB; title ≤120; note ≤500 chars.

## Capas (vigentes)
- `src/lib/logic.js`: puro, sin DOM, unit-testable (streaks, breakdown, backups, clean/parseBackup).
- `src/lib/store.svelte.js`: único `app` $state; acciones mutan + persisten (debounced, cross-tab sync, copias `*_corrupt`/`*_pre-clean`/`*_conflict` antes de sobrescribir).
- Componentes: leen `app`, no guardan otro estado.

## Estado activo (Fase 2, verificada)
- `npm test`: 27/27 (14 orig. + 13 en `test/perf-refactor.test.js`). `npm run build`: OK (51.75 kB gzip JS). `git diff --check`: limpio. Review: aprobado.
- 6 cambios: `public/sw.js` (receiveShare valida `mode==='navigate'`, multipart/form-data, `Sec-Fetch-Site`∈{same-origin,none,ausente}, rechaza Content-Length >5.5 MB antes de parsear; tope 5 MB), `vercel.json` (cabeceras globales: CSP + frame-ancestors 'none', X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy no-referrer, Permissions-Policy), `src/lib/logic.js` (streaks 1 pase/día; breakdown indexa completions 1 pase; id `routine:a:b:<fecha>` solo a `a:b`), vistas (dayStat 1 vez/día en MonthView/StatsView; heatmap futuros sin calcular; RoutinesView rects 1 vez en `down()`), `src/lib/focus.svelte.js` (tick 250→500 ms), `src/lib/store.svelte.js` (conflicto: sufijo `-${stored}`, no sobrescribe `_conflict`).

## Pendientes inmediatos
- Medir rendimiento en hardware objetivo (Intel HD 4600 / 8 GB / móviles 4 GB: cambio de mes, tab con fondo, foco corriendo). Presupuesto: sin tarea de main thread >100 ms. Si falla: bajar blur en `@media (max-width:700px)` (`src/app.css:333-334`) y sincronizar `DESIGN.md:213-214`.
- Share target: confirmar `Sec-Fetch-Site: none` en el share real del SO.

## Reglas de mantenimiento
- Sin `tsc`/lint en el repo: verificación = `npm test` + `npm run build`.
- Si cambia el script inline de `index.html:17`: actualizar el hash en la meta CSP **y** en `vercel.json`.
- Si cambia `BACKUP_MAX` de `src/lib/logic.js`: sincronizar `SHARE_MAX` de `public/sw.js`.
- Si se genera un id de rutina con otro patrón: revisar el parseo de `breakdown` en `src/lib/logic.js:285-301`.
- No tocar `claude-mem`, `.commandcode/`, `.impeccable/`; no modificar `src/`, `test/`, `public/` ni `vercel.json` desde este agente.
