<script>
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';
  import { app, shiftMonth, thisMonth, openDay, loadStarter, goView } from '../lib/store.svelte.js';
  import { MON, MS, DW, key, addD, dayStat, dayRatio, daySummary, clampYear, hasMeaningfulData } from '../lib/logic.js';

  const DOW = DW.map((d) => d.slice(0, 3));
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const y = $derived(app.month.getFullYear());
  const m = $derived(app.month.getMonth());
  const notCurrent = $derived(y !== app.today.getFullYear() || m !== app.today.getMonth());
  const fresh = $derived(!hasMeaningfulData(app.data));

  const cells = $derived.by(() => {
    const first = new Date(y, m, 1), start = addD(first, -first.getDay());
    // Months that fit in five weeks should not reserve a sixth empty row.
    const rows = Math.max(5, Math.ceil((first.getDay() + new Date(y, m + 1, 0).getDate()) / 7));
    const days = Array.from({ length: 44 }, (_, i) => addD(start, i - 1)); // one extra day each side for streak runs
    const full = days.map((d) => { const r = dayRatio(app.data, d); return r.t > 0 && r.n === r.t; });
    return Array.from({ length: rows * 7 }, (_, i) => {
      const d = days[i + 1], k = key(d), st = dayStat(app.data, d), T = st.t.length, A = st.active;
      const rest = !A && st.ex > 0;
      const label = `${DW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} — ${daySummary(st)}${app.data.notes[k] ? ', has note' : ''}`;
      return { d, k, st, T, A, rest, label, inM: d.getMonth() === m, isT: +d === +app.today, full: full[i + 1] };
    });
  });
  const defIdx = $derived.by(() => {
    const t = cells.findIndex((c) => c.isT && c.inM);
    return t >= 0 ? t : cells.findIndex((c) => c.inM);
  });
  const rows = $derived.by(() => Array.from({ length: Math.ceil(cells.length / 7) }, (_, r) => cells.slice(r * 7, r * 7 + 7)));
  let focusIdx = $state(null);
  const tabIdx = $derived(focusIdx ?? defIdx);
  $effect(() => { app.month; focusIdx = null; });

  function gridKey(e) {
    const b = e.target.closest('.cell');
    if (!b) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDay(b.dataset.k); return; }
    const i = +b.dataset.i;
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'ArrowDown' ? i + 7 : e.key === 'ArrowUp' ? i - 7 : e.key === 'Home' ? i - (i % 7) : e.key === 'End' ? i - (i % 7) + 6 : -1;
    if (n < 0) return;
    e.preventDefault();
    const g = e.currentTarget;
    // Stay inside the real grid: 5-row months have 35 cells, not 42.
    if (n < cells.length) { focusIdx = n; tick().then(() => g.querySelectorAll('.cell')[n]?.focus()); }
  }

  /* month picker */
  let yr = $state(0), wrap, headBtn, wasOpen = false, skipFocus = false;
  function toggle() {
    if (app.monthPop) { app.monthPop = false; return; }
    yr = y; app.monthPop = true;
    tick().then(() => wrap?.querySelector('.mg [aria-pressed=true]')?.focus());
  }
  function pick(i) { app.month = new Date(yr, i, 1); app.monthPop = false; }
  $effect(() => {
    if (!app.monthPop && wasOpen && !skipFocus) headBtn?.focus();
    skipFocus = false;
    wasOpen = app.monthPop;
  });
  function outside(e) { if (app.monthPop && wrap && !wrap.contains(e.target)) { skipFocus = true; app.monthPop = false; } }
</script>

<svelte:window onmousedown={outside} />

<div class="view" id="view-calendar" role="tabpanel" aria-labelledby="t-calendar">
  <div class="bar">
    <div class="wrap" bind:this={wrap}>
      <h1 aria-live="polite">
        <button class="mhb" type="button" bind:this={headBtn} aria-haspopup="dialog" aria-expanded={app.monthPop} onclick={toggle}>
          {MON[m]} <small>{y}</small><Icon name="down" size={18} />
        </button>
      </h1>
      {#if app.monthPop}
        <div class="pop" role="dialog" aria-label="Choose month">
          <div class="ys">
            <button type="button" class="pi" aria-label="Previous year" disabled={yr <= 1900} onclick={() => (yr = clampYear(yr - 1))}><Icon name="left" size={16} /></button>
            <span class="mono" aria-live="polite">{yr}</span>
            <button type="button" class="pi" aria-label="Next year" disabled={yr >= 2100} onclick={() => (yr = clampYear(yr + 1))}><Icon name="right" size={16} /></button>
          </div>
          <div class="mg">
            {#each MS as n, i}
              <button type="button" class="pi" aria-pressed={yr === y && i === m} onclick={() => pick(i)}>{n}</button>
            {/each}
          </div>
        </div>
      {/if}
    </div>
    {#if notCurrent}<span class="chip">Not the current month</span>{/if}
    <div class="nav">
      <button type="button" class="btn icon" aria-label="Previous month" onclick={() => shiftMonth(-1)}><Icon name="left" size={18} /></button>
      <button type="button" class="btn" onclick={thisMonth}>Today</button>
      <button type="button" class="btn icon" aria-label="Next month" onclick={() => shiftMonth(1)}><Icon name="right" size={18} /></button>
    </div>
  </div>

  {#if fresh}
    <div class="start">
      <h2>A blank month.</h2>
      <p>Load a full week of editable routines, or write your own from scratch. Everything stays in this browser.</p>
      <div class="f start-actions">
        <button type="button" class="btn pri" onclick={loadStarter}>Load starter schedule</button>
        <button type="button" class="btn" onclick={() => goView('routines')}>Create my own</button>
      </div>
      <small>You can export a backup at any time from the Backup tab.</small>
    </div>
  {:else}
    <div class="cal">
      <div class="dow" aria-hidden="true">{#each DOW as n}<span>{n}</span>{/each}</div>
      {#key app.month.getTime()}
        <div class="hgrid" role="grid" tabindex="-1" aria-label="Month calendar" onkeydown={gridKey}>
          {#each rows as row, ri (ri)}
            <div class="rw" role="row">
              {#each row as c, ci (c.k)}
                {@const i = ri * 7 + ci}
                <button
                  type="button" role="gridcell" class="cell" class:out={!c.inM} class:today={c.isT} class:full={c.full} class:rest={c.rest}
                  data-i={i} data-k={c.k} style:--p={c.A ? c.st.n / c.A : 0}
                  aria-label={c.label} tabindex={i === tabIdx ? 0 : -1} onclick={() => openDay(c.k)}
                >
                  <span class="d"><span class="n">{c.d.getDate()}</span>{#if app.data.notes[c.k]}<i class="pen" title="Has note"></i>{/if}</span>
                  {#if !c.rest}
                    <span class="tasks">
                      {#each c.st.t.slice(0, 2) as x (x.id)}
                        <span class="task {x.acc ? 'a-' + x.acc : x.tag ? 'tg-' + x.tag : ''}" class:done={x.state === 'done'} class:ex={x.state === 'excused'}>
                          <i class="sw" aria-hidden="true"></i>
                          <span class="tt"><b class="mono">{x.time}</b> {x.title}</span>
                        </span>
                      {/each}
                    </span>
                    {#if c.T > 2}<span class="more more-d">+{c.T - 2}</span>{/if}
                    {#if c.T > 1}<span class="more more-m">+{c.T - 1}</span>{/if}
                  {:else}
                    <span class="restlbl">rest</span>
                  {/if}
                  <span class="ink" aria-hidden="true"></span>
                </button>
              {/each}
            </div>
          {/each}
        </div>
      {/key}
    </div>

    <details class="key">
      <summary>Legend &amp; shortcuts</summary>
      <div class="keybody">
        <span><i class="sw"></i> The line under each date is the share of the day's tasks done. A run of full cells is a streak. Dashed days are rest days: they neither count nor break a streak.</span>
        <span class="hint"><kbd>←</kbd> <kbd>→</kbd> months · <kbd>T</kbd> today · <kbd>{mac ? '⌘ K' : 'Ctrl K'}</kbd> commands</span>
        <span class="swipe">Swipe left or right to change month.</span>
      </div>
    </details>
  {/if}
</div>

<style>
  .wrap { position: relative; }
  h1 { font-size: var(--fs-display); line-height: 1; font-weight: 600; font-variation-settings: 'opsz' 72; }
  .mhb {
    display: inline-flex; align-items: baseline; gap: var(--sp-2); border: 0; background: none;
    min-height: 44px; padding: 0 var(--sp-1); border-radius: var(--r-sm); font: inherit; letter-spacing: inherit;
  }
  .mhb small { font: 400 .55em var(--font-mono); color: var(--tx2); }
  .mhb :global(svg) { align-self: center; color: var(--tx2); transition: transform .2s var(--ease); }
  .mhb[aria-expanded='true'] :global(svg) { transform: rotate(180deg); }

  .pop {
    position: absolute; z-index: 10; top: calc(100% + 8px); left: 0; min-width: 240px; padding: var(--sp-3);
    border-radius: var(--r-xl); border: var(--glass-edge); background: var(--mat-thick);
    box-shadow: var(--glass-shadow);
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .pop { -webkit-backdrop-filter: var(--glass-thick); backdrop-filter: var(--glass-thick); }
  }
  .ys { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--sp-2); font-weight: 600; }
  .mg { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-1); }
  .pi {
    min-height: 40px; min-width: 40px; display: inline-grid; place-items: center;
    border: 0; border-radius: var(--r-xs); background: none; font-size: 14px;
  }
  .pi:hover:not(:disabled) { background: var(--surface-2); }
  .pi:disabled { opacity: .4; cursor: default; }
  .pi[aria-pressed='true'] { background: var(--accent); color: var(--on-accent); font-weight: 600; }

  /* Grid rules are drawn on cell borders and the containers stay transparent,
     so the translucent cell fills sit over the sheet (and its photo) instead
     of an opaque --line plate. Solid `background` before each color-mix is the
     fallback for browsers without color-mix. */
  .cal { border: 1px solid var(--line); background: transparent; display: flex; flex-direction: column; gap: 0; }
  .dow { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0; background: transparent; }
  .dow span {
    padding: var(--sp-2) var(--sp-1);
    border-right: 1px solid var(--line); border-bottom: 1px solid var(--line);
    background: var(--surface); background: color-mix(in oklch, var(--surface) 30%, transparent);
    font: 500 11px var(--font-mono); letter-spacing: .1em; text-transform: uppercase;
    color: var(--tx2); text-align: center;
  }
  .hgrid { display: flex; flex-direction: column; gap: 0; background: transparent; }
  .rw { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0; background: transparent; }
  .cell {
    position: relative; overflow: hidden; min-height: 120px; padding: var(--sp-2);
    text-align: left; display: flex; flex-direction: column; gap: var(--sp-1);
    border: 0; border-radius: 0;
    border-right: 1px solid var(--line); border-bottom: 1px solid var(--line);
    background: var(--bg); background: color-mix(in oklch, var(--bg) 30%, transparent); color: var(--tx);
    transition: background .12s;
  }
  /* Outer grid edges are covered by .cal's border — strip the doubled rules. */
  .dow span:last-child, .cell:last-child { border-right: 0; }
  .rw:last-child .cell { border-bottom: 0; }
  .cell:hover { background: var(--surface); background: color-mix(in oklch, var(--surface) 66%, transparent); }
  /* overflow:hidden would clip/cover the default outward :focus-visible ring
     (2px + 2px offset), and the 1px cell borders sit at the edge; pull the
     ring inside so it clears both. */
  .cell:focus-visible { outline-offset: -3px; }
  .cell.out { background: var(--surface-3); background: color-mix(in oklch, var(--surface-3) 20%, transparent); }
  .cell.out .d { opacity: .65; }
  .cell.out .tasks, .cell.out .more, .cell.out .restlbl, .cell.out .pen, .cell.out .ink { display: none; }
  .cell.today::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: var(--accent);
  }
  .cell.rest::after {
    content: ''; position: absolute; left: 0; right: 0; bottom: 0; border-bottom: 1px dashed var(--line-ctl);
  }
  .d { display: flex; align-items: center; gap: var(--sp-2); }
  .n {
    font: 600 17px/1 var(--font-display); font-variant-numeric: tabular-nums;
    min-width: 24px; height: 24px; display: inline-grid; place-items: center; border-radius: var(--r-xs);
  }
  .today .n { background: var(--accent); color: var(--on-accent); }
  .pen { width: 4px; height: 4px; background: var(--warn); }
  .tasks { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .task {
    display: grid; grid-template-columns: 3px minmax(0, 1fr); gap: 5px; align-items: center;
    min-width: 0; font-size: 11px; line-height: 1.3; color: var(--tx2);
  }
  .task .sw { width: 3px; height: 3px; background: var(--ac, var(--line-2)); }
  .task .tt { min-width: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .task .tt b { font: 500 11px var(--font-mono); color: var(--tx2); margin-right: 3px; }
  .task.done .tt { text-decoration: line-through; text-decoration-thickness: 1px; }
  .task.ex .tt { font-style: italic; }
  .restlbl { font: 500 11px var(--font-mono); letter-spacing: .08em; text-transform: uppercase; color: var(--tx2); }
  .more { font: 500 11px var(--font-mono); color: var(--tx2); }
  .more-m { display: none; }
  .ink {
    position: absolute; left: 0; bottom: 0; height: 3px; width: calc(var(--p) * 100%);
    background: var(--good); pointer-events: none;
  }

  .key { margin-top: var(--sp-3); }
  .key summary {
    cursor: pointer; font: 500 var(--fs-label) var(--font-mono); letter-spacing: .1em;
    text-transform: uppercase; color: var(--tx2); min-height: 44px; display: flex; align-items: center;
  }
  .key summary:hover { color: var(--tx); }
  .keybody { display: flex; gap: var(--sp-3); flex-wrap: wrap; align-items: center; font-size: 12px; color: var(--tx2); padding: 0 0 var(--sp-2); }
  .keybody .sw { display: inline-block; width: 14px; height: 14px; border: 1px solid var(--line-2); background: linear-gradient(to top, var(--good) 0 3px, var(--bg) 3px); }
  .keybody .hint { margin-left: auto; }
  .keybody .swipe { display: none; }

  .start {
    max-width: 620px; margin: var(--sp-5) auto 0; padding: var(--sp-6) 0;
    border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); text-align: center;
  }
  .start h2 { font: 600 26px/1.15 var(--font-display); letter-spacing: -.015em; }
  .start p { margin: var(--sp-3) auto var(--sp-5); max-width: 44ch; color: var(--tx2); line-height: 1.55; }
  .start-actions { justify-content: center; }
  .start small { display: block; margin-top: var(--sp-4); color: var(--tx2); font-size: 12px; }

  @media (max-width: 700px) {
    h1 { font-size: 30px; }
    .dow span { padding: var(--sp-1) 0; font-size: 11px; }
    .cell { min-height: 64px; padding: 6px; gap: 2px; }
    .task:nth-child(2) { display: none; }
    .task { grid-template-columns: minmax(0, 1fr); font-size: 11px; }
    .task .sw { display: none; }
    .task .tt b { display: none; }
    .task .tt { white-space: nowrap; text-overflow: ellipsis; display: block; overflow: hidden; }
    .more-d { display: none; }
    .more-m { display: block; }
    .n { font-size: 15px; min-width: 22px; height: 22px; }
    .keybody .hint { display: none; }
    .keybody .swipe { display: inline; }
    .pi { min-height: 44px; min-width: 44px; }
    .start { margin-top: var(--sp-4); padding: var(--sp-5) 0; }
    .start-actions { flex-direction: column; align-items: stretch; }
  }
  @media (orientation: landscape) and (max-height: 500px) { .cell { min-height: 44px; } }
</style>
