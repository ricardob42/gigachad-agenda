<script>
  import { tick } from 'svelte';
  import { app } from '../lib/store.svelte.js';
  import { MON, MS, DW, addD, weekStart, heatLevel, streaks, streakLit, monthTotals, allTime, breakdown, freqLabel, dayStat } from '../lib/logic.js';

  const weeks = $derived(app.vw <= 700 ? 13 : 26);

  const heat = $derived.by(() => {
    const st0 = addD(weekStart(app.today), -7 * (weeks - 1));
    let full = 0, withT = 0;
    const cols = Array.from({ length: weeks }, (_, c) => {
      const sun = addD(st0, c * 7);
      // Label the week a month begins in, so the current month is named even when it starts mid-week.
      const first = Array.from({ length: 7 }, (_, r) => addD(sun, r)).find((d) => d.getDate() === 1);
      const label = c === 0 || first ? MS[(first || sun).getMonth()] : '';
      const cells = Array.from({ length: 7 }, (_, r) => {
        const d = addD(sun, r), up = d > app.today, st = up ? null : dayStat(app.data, d), lv = up ? -2 : heatLevel(st.n, st.active), rest = !up && !st.active && st.ex > 0;
        if (!up && st.active) { withT++; if (st.n === st.active) full++; }
        const info = up ? 'upcoming' : rest ? 'rest day' : st.active ? `${st.n} of ${st.active} done` : 'no tasks';
        return { cls: up ? 'up' : rest ? 'rest' : lv < 0 ? 'none' : 'lv' + lv, td: +d === +app.today, title: `${DW[d.getDay()].slice(0, 3)}, ${MS[d.getMonth()]} ${d.getDate()} — ${info}` };
      });
      return { label, cells };
    });
    return { cols, full, withT };
  });

  const sk = $derived(streaks(app.data, app.today));
  const lit = $derived(streakLit(app.data, app.today));
  const risk = $derived(!lit && sk.cur > 0);
  const mt = $derived(monthTotals(app.data, app.month.getFullYear(), app.month.getMonth()));
  const pct = $derived(mt.t ? Math.round((mt.n / mt.t) * 100) : 0);
  const rest = $derived([
    [String(sk.best), 'Best streak', 'last 12 months'],
    [`${pct}%`, 'Month completion', `${mt.n}/${mt.t} · ${MON[app.month.getMonth()]}`],
    [allTime(app.data).toLocaleString('en-US'), 'Tasks completed', 'all time'],
  ]);
  const last7 = $derived(Array.from({ length: 7 }, (_, j) => { const d = addD(app.today, j - 6), st = dayStat(app.data, d), rt = { n: st.n, t: st.active }; return { d, rt, rest: !rt.t && st.ex > 0, td: j === 6 }; }));
  const rows = $derived(breakdown(app.data, app.today));

  // Roving focus: one tab stop for the heatmap, arrows move between days.
  let heatIdx = $state(null), hmEl;
  const heatTotal = $derived(weeks * 7);
  const heatTab = $derived(heatIdx ?? Math.min(heatTotal - 1, (weeks - 1) * 7 + app.today.getDay()));
  function heatKey(e) {
    const t = e.target.closest?.('.hc');
    if (!t) return;
    const i = +t.dataset.hi;
    const n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowRight' ? i + 7 : e.key === 'ArrowLeft' ? i - 7 : e.key === 'Home' ? 0 : e.key === 'End' ? heatTotal - 1 : -1;
    if (n < 0 || n >= heatTotal) return;
    e.preventDefault();
    heatIdx = n;
    tick().then(() => hmEl?.querySelectorAll('.hc')[n]?.focus());
  }
</script>

<div class="view" id="view-stats" role="tabpanel" aria-labelledby="t-stats">
  <div class="bar"><h1>The record</h1><span class="chip">Last {weeks} weeks</span></div>

  <section class="hero" aria-label="Summary">
    <div class="streak">
      <span class="k">Current streak</span>
      <div class="figure">
        <b class="mono">{sk.cur}</b>
        <span>{sk.cur === 1 ? 'day' : 'days'}</span>
      </div>
      {#if risk}
        <p class="risk">At risk — finish today to keep it.</p>
      {:else}
        <p class="hint">In a row · rest days excluded.</p>
      {/if}
    </div>
    {#each rest as [value, label, note]}
      <div class="stat">
        <span class="k">{label}</span>
        <b class="mono">{value}</b>
        <small>{note}</small>
      </div>
    {/each}
  </section>

  <section class="sec">
    <div class="rowhead">
      <h2>Completed days</h2>
      <span class="hint">{heat.full} full of {heat.withT} with tasks</span>
    </div>
    <div class="hmw">
      <div class="hm" role="grid" tabindex="-1" aria-label="Completion heatmap, last {weeks} weeks: {heat.full} fully completed days out of {heat.withT} days with tasks. Use arrow keys to inspect days." bind:this={hmEl} onkeydown={heatKey}>
        {#each heat.cols as col, c}
          <div class="hmc" role="row">
            <div class="hml" aria-hidden="true">{col.label}</div>
            {#each col.cells as x, r}
              <div class="hc {x.cls}" role="cell" class:td={x.td} title={x.title} aria-label={x.title} data-hi={c * 7 + r} tabindex={c * 7 + r === heatTab ? 0 : -1}></div>
            {/each}
          </div>
        {/each}
      </div>
    </div>
    <div class="leg"><span>Less</span>{#each ['lv0', 'lv1', 'lv2', 'lv3', 'lv4'] as c}<div class="hc {c}"></div>{/each}<span>More</span><div class="hc none"></div><span>No tasks</span><div class="hc rest"></div><span>Rest day</span><div class="hc up"></div><span>Upcoming</span></div>
  </section>

  <section class="sec">
    <div class="rowhead"><h2>The last seven</h2><span class="hint">Task share per day</span></div>
    <div class="l7">
      {#each last7 as x}
        <div class="l7c" class:td={x.td}>
          <div class="l7t" class:full={x.rt.t && x.rt.n === x.rt.t} class:rest={x.rest} title={x.rest ? 'rest day' : x.rt.t ? `${x.rt.n} of ${x.rt.t} done` : 'no tasks'}><i style:height="{x.rt.t ? (x.rt.n / x.rt.t) * 100 : 0}%"></i></div>
          <div class="l7l">{DW[x.d.getDay()].slice(0, 3)} {x.rest ? 'rest' : x.rt.t ? `${x.rt.n}/${x.rt.t}` : '–'}</div>
        </div>
      {/each}
    </div>
  </section>

  <section class="sec">
    <div class="rowhead"><h2>By routine</h2><span class="hint">Last 30 days</span></div>
    {#if !rows.length}<p class="empty">No active routines.</p>{:else}
      <div class="btw" role="table" aria-label="Routine breakdown">
        <div class="btr bth" role="row"><div class="bn" role="columnheader">#</div><div role="columnheader">Routine</div><div role="columnheader">Done</div><div class="ba" role="columnheader">All time</div></div>
        <div class="btb" role="rowgroup">
          {#each rows as x, j (x.r.id)}
            <div class="btr {x.r.accent ? 'a-' + x.r.accent : ''}" role="row">
              <div class="bn" role="cell">{String(j + 1).padStart(2, '0')}</div>
              <div role="cell"><div class="bname">{x.r.name}</div><div class="bm">{x.r.time} · {freqLabel(x.r)}</div></div>
              <div class="bp" role="cell"><span>{x.done}/{x.exp} · {x.pct}%</span><div class="mp"><i style:width="{x.pct}%"></i></div></div>
              <div class="ba" role="cell">{x.all}</div>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  </section>
</div>

<style>
  h1 { font-size: var(--fs-h1); }
  .hero {
    display: grid; grid-template-columns: 1.5fr repeat(3, 1fr);
    border-block: 1px solid var(--line); margin-bottom: var(--sp-3); background: transparent;
  }
  .streak, .stat { padding: var(--sp-4) var(--sp-3); display: grid; align-content: start; gap: var(--sp-1); min-width: 0; }
  .streak { padding-left: 0; }
  .stat { border-left: 1px solid var(--line); }
  .figure { display: flex; align-items: baseline; gap: var(--sp-2); color: var(--accent); }
  .figure b { font: 600 var(--fs-figure)/.95 var(--font-display); font-variant-numeric: tabular-nums; letter-spacing: -.03em; }
  .figure span { font: 500 12px var(--font-mono); letter-spacing: .08em; text-transform: uppercase; color: var(--tx2); }
  .risk { font-size: 12px; color: var(--warn); border-bottom: 1px dashed var(--warn); justify-self: start; }
  .stat b { font: 500 26px/1.1 var(--font-mono); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .stat small { font-size: 12px; color: var(--tx2); }

  .rowhead { display: flex; align-items: baseline; justify-content: space-between; gap: var(--sp-3); flex-wrap: wrap; margin-bottom: var(--sp-3); }
  .rowhead h2 { font-size: 15px; font-weight: 600; }

  .hmw { overflow-x: auto; padding-bottom: var(--sp-1); }
  .hm { display: flex; gap: var(--sp-1); min-width: max-content; }
  .hmc { flex: 1 1 24px; min-width: 24px; max-width: 48px; display: grid; grid-template-rows: 16px repeat(7, auto); gap: var(--sp-1); }
  .hml { font: 500 11px/16px var(--font-mono); color: var(--tx2); height: 16px; white-space: nowrap; }
  .hc { aspect-ratio: 1; border-radius: var(--r-xs); border: 1px solid var(--line); }
  .hc[tabindex='0']:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
  .hc.none { background: transparent; }
  .hc.lv0 { background: var(--surface-2); }
  .hc.lv1 { background: color-mix(in oklch, var(--good) 24%, var(--bg)); border-color: color-mix(in oklch, var(--good) 34%, var(--bg)); }
  .hc.lv2 { background: color-mix(in oklch, var(--good) 46%, var(--bg)); border-color: color-mix(in oklch, var(--good) 56%, var(--bg)); }
  .hc.lv3 { background: color-mix(in oklch, var(--good) 70%, var(--bg)); border-color: color-mix(in oklch, var(--good) 78%, var(--bg)); }
  .hc.lv4 { background: var(--good); border-color: var(--good); }
  .hc.up { border-style: dashed; } .hc.rest { border-style: dashed; background: var(--surface); }
  .hc.td { outline: 2px solid var(--tx); outline-offset: 1px; }
  .leg { display: flex; align-items: center; gap: var(--sp-2); margin-top: var(--sp-3); font-size: 12px; color: var(--tx2); flex-wrap: wrap; }
  .leg .hc { width: 16px; }

  .l7 { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-block: 1px solid var(--line); }
  .l7c { display: grid; gap: var(--sp-2); justify-items: center; padding: var(--sp-3) var(--sp-2); border-left: 1px solid var(--line); }
  .l7c:first-child { border-left: 0; }
  .l7t { position: relative; width: 24px; height: 72px; border-bottom: 1px solid var(--line-2); background: color-mix(in oklch, var(--surface) 55%, transparent); overflow: hidden; }
  .l7t i { position: absolute; left: 0; right: 0; bottom: 0; background: var(--good); transition: height .5s var(--ease); }
  .l7t.rest { background: color-mix(in oklch, var(--surface) 55%, transparent); border-bottom-style: dashed; }
  .l7t.rest::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(-45deg, color-mix(in oklch, var(--surface) 55%, transparent) 0 5px, color-mix(in oklch, var(--surface-2) 55%, transparent) 5px 10px); }
  .l7l { font: 500 11px var(--font-mono); color: var(--tx2); text-align: center; }
  .l7c.td .l7l { color: var(--tx); font-weight: 700; } .l7c.td .l7t { border-bottom-color: var(--accent); border-bottom-width: 2px; }

  .btw { border-top: 1px solid var(--line); }
  .btr { display: grid; grid-template-columns: 32px minmax(0, 1fr) minmax(120px, 220px) 72px; gap: var(--sp-3); align-items: center; padding: var(--sp-2) 0; border-bottom: 1px solid var(--line); }
  .bth { font: 500 11px var(--font-mono); letter-spacing: .08em; text-transform: uppercase; color: var(--tx2); border-bottom: 1px solid var(--line-2); padding-bottom: var(--sp-2); }
  .bn { text-align: center; font-family: var(--font-mono); color: var(--tx2); font-size: 12px; }
  .bname { font-weight: 500; overflow-wrap: anywhere; }
  .bm { font-size: 12px; color: var(--tx2); font-family: var(--font-mono); }
  .bp { display: grid; gap: var(--sp-1); font: 12px var(--font-mono); }
  .mp { height: 4px; background: color-mix(in oklch, var(--surface-3) 55%, transparent); overflow: hidden; }
  .mp i { display: block; height: 100%; background: var(--ac, var(--good)); transition: width .5s var(--ease); }
  .ba { text-align: right; font-family: var(--font-mono); }
  @media (max-width: 980px) {
    .hero { grid-template-columns: 1fr 1fr 1fr; }
    .streak { grid-column: 1 / -1; border-bottom: 1px solid var(--line); padding-left: var(--sp-3); }
    .stat:first-of-type { border-left: 0; }
  }
  @media (max-width: 700px) {
    .btr { grid-template-columns: 24px minmax(0, 1fr) 96px; }
    .btr .ba { display: none; }
    .stat b { font-size: 21px; }
    .l7t { height: 56px; }
  }
  @media (max-width: 400px) {
    .hm { gap: 3px; }
    .hmc { min-width: 0; }
  }
</style>
