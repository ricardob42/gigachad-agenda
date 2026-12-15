<script>
  import Icon from './Icon.svelte';
  import { app, shiftWeek, thisWeek, openDay, cycleTask, moveTo, copyTasks } from '../lib/store.svelte.js';
  import { MON, DW, key, addD, dayStat, weekLabel, daySummary, taskAria, taskChecked } from '../lib/logic.js';

  const days = $derived(Array.from({ length: 7 }, (_, i) => {
    const d = addD(app.week, i), k = key(d), st = dayStat(app.data, d);
    return { d, k, st, isT: +d === +app.today, fut: d > app.today, custom: Object.keys(app.data.customTasks[k] || {}).length };
  }));
  const total = $derived(days.reduce((a, x) => a + x.st.active, 0));
  const done = $derived(days.reduce((a, x) => a + x.st.n, 0));

  let dragT = $state(null), over = $state(null), copyFrom = $state(null);
  const headLabel = (x) => `${DW[x.d.getDay()]}, ${MON[x.d.getMonth()]} ${x.d.getDate()}, ${daySummary(x.st)}${app.data.notes[x.k] ? ', has note' : ''}`;
</script>

<div class="view" id="view-week" role="tabpanel" aria-labelledby="t-week">
  <div class="bar">
    <h1 aria-live="polite">{weekLabel(app.week)}</h1>
    {#if total}<span class="chip">{done}/{total} this week</span>{/if}
    <div class="nav">
      <button type="button" class="btn icon" aria-label="Previous week" onclick={() => shiftWeek(-1)}><Icon name="left" size={18} /></button>
      <button type="button" class="btn" onclick={thisWeek}>Today</button>
      <button type="button" class="btn icon" aria-label="Next week" onclick={() => shiftWeek(1)}><Icon name="right" size={18} /></button>
    </div>
  </div>

  <div class="wgrid" class:dnd={dragT}>
    {#each days as x (x.k)}
      <div
        class="wcard" class:today={x.isT} class:future={x.fut} class:over={over === x.k} data-k={x.k}
        role="group" aria-label={headLabel(x)}
        ondragover={(e) => { if (!dragT) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; over = x.k; }}
        ondragleave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) over = null; }}
        ondrop={(e) => { e.preventDefault(); over = null; if (dragT) moveTo(dragT.k, dragT.id, x.k); }}
      >
        <div class="wtop">
          <button type="button" class="wh" aria-label={headLabel(x)} onclick={() => openDay(x.k)}>
            <span class="dw">{DW[x.d.getDay()].slice(0, 3)}</span>
            <span class="dn">{x.d.getDate()}</span>
            {#if app.data.notes[x.k]}<i class="pen"></i>{/if}
            <span class="ct">{#if x.st.active}{x.st.n}/{x.st.active}{:else if x.st.ex}Rest{/if}</span>
          </button>
          <button type="button" class="x wcopy" aria-label="Copy custom tasks from {DW[x.d.getDay()]}" aria-expanded={copyFrom === x.k} onclick={() => (copyFrom = copyFrom === x.k ? null : x.k)}><Icon name="copy" size={16} /></button>
        </div>
        <div class="prog"><i style:width="{x.st.active ? (x.st.n / x.st.active) * 100 : 0}%"></i></div>

        {#if copyFrom === x.k}
          <div class="copy" role="group" aria-label="Copy to">
            <span>{x.custom ? `Copy ${x.custom} custom task${x.custom === 1 ? '' : 's'} to…` : 'No custom tasks to copy'}</span>
            <div class="f">
              {#each days as y (y.k)}
                {#if y.k !== x.k}<button type="button" class="btn sm" disabled={!x.custom} onclick={() => { copyFrom = null; copyTasks(x.k, y.k); }}>{DW[y.d.getDay()].slice(0, 3)} {y.d.getDate()}</button>{/if}
              {/each}
            </div>
          </div>
        {/if}

        <ul class="wl">
          {#if !x.st.t.length}<li class="empty">{x.fut ? 'Nothing scheduled.' : 'Nothing recorded.'}</li>{/if}
          {#each x.st.t as t (t.id)}
            <li>
              <button
                type="button" class="row wrow {t.acc ? 'a-' + t.acc : t.tag ? 'tg-' + t.tag : ''}" role="checkbox" aria-checked={taskChecked(t.state)}
                aria-label={taskAria(t)} draggable={t.custom} onclick={() => cycleTask(x.k, t.id)}
                ondragstart={(e) => { dragT = { k: x.k, id: t.id }; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', t.id); } catch { /* ignore */ } }}
                ondragend={() => { dragT = null; over = null; }}
              >
                <span class="box">
                  {#if t.state === 'done'}<Icon name="check" size={14} stroke={3} />{:else if t.state === 'excused'}<Icon name="rest" size={12} stroke={2.4} />{/if}
                </span>
                <i class="ac" aria-hidden="true"></i>
                <span class="tm">{t.time}</span>
                <span class="t">{t.title}</span>
              </button>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>

  <p class="whint">Select a task to cycle: not done, done, excused.</p>
</div>

<style>
  h1 { font-size: var(--fs-h1); line-height: 1.05; font-weight: 600; font-variation-settings: 'opsz' 72; }
  .wgrid {
    display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0;
    background: transparent; border: 1px solid var(--line); align-items: stretch;
  }
  .wcard {
    position: relative; display: flex; flex-direction: column; gap: var(--sp-2);
    padding: var(--sp-3); min-width: 0; background: transparent;
    border-right: 1px solid var(--line); border-bottom: 1px solid var(--line);
  }
  .wcard.today::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: var(--accent); }
  .wcard.over { outline: 2px dashed var(--accent); outline-offset: -2px; }
  .whint { margin: var(--sp-3) 0 0; font-size: 12px; color: var(--tx2); }
  .wtop { display: flex; align-items: center; gap: var(--sp-1); }
  .wh { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: var(--sp-2); min-height: 36px; padding: 0; border: 0; background: none; text-align: left; }
  .dn { font: 600 28px/1 var(--font-display); font-variant-numeric: tabular-nums; }
  .today .dn { color: var(--accent); }
  .dw { font: 500 11px var(--font-mono); letter-spacing: .12em; text-transform: uppercase; color: var(--tx2); }
  .ct { margin-left: auto; font: 500 11px var(--font-mono); color: var(--tx2); }
  .pen { width: 4px; height: 4px; background: var(--warn); align-self: center; }
  .wcopy { width: 36px; height: 36px; }
  @media (hover: hover) { .wcopy { opacity: 0; } .wcard:hover .wcopy, .wcopy:focus-visible, .wcopy[aria-expanded='true'] { opacity: 1; } }
  .prog { height: 2px; background: color-mix(in oklch, var(--surface-3) 55%, transparent); overflow: hidden; }
  .prog i { display: block; height: 100%; background: var(--good); transition: width .3s var(--ease); }
  .copy {
    display: grid; gap: var(--sp-2); padding: var(--sp-2) 0; border-top: 1px dashed var(--line-2);
    font-size: 12px; color: var(--tx2);
  }
  .wl { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: minmax(0, 1fr); }
  .wl .empty { font-size: 13px; padding: var(--sp-2) 0; }
  .wrow { min-height: 40px; padding: 0 var(--sp-1); gap: var(--sp-2); font-size: 13px; }
  .wrow .tm { font-size: 11px; }
  .wrow[draggable='true'] { cursor: grab; }
  .wcard.future .ct { opacity: .7; }
  @media (width > 980px) {
    .wcard { border-bottom: 0; }
    .wcard:nth-child(7n) { border-right: 0; }
  }
  @media (min-width: 981px) {
    .wrow {
      display: grid; grid-template-columns: 20px 4px minmax(0, 1fr);
      grid-template-areas: 'box ac time' 'box ac title';
      align-items: center; column-gap: 6px; row-gap: 1px; min-height: 44px; padding: var(--sp-1);
    }
    .wrow .box { grid-area: box; align-self: center; }
    .wrow .ac { grid-area: ac; align-self: center; }
    .wrow .tm { grid-area: time; justify-self: start; }
    .wrow .t {
      grid-area: title; white-space: normal; overflow-wrap: anywhere; line-height: 1.25;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
    }
  }
  @media (width <= 980px) {
    .wcard:nth-child(2n) { border-right: 0; }
    .wcard:last-child { border-bottom: 0; }
  }
  @media (max-width: 980px) { .wgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (min-width: 701px) and (max-width: 980px) { .wgrid::after { content: ''; } }
  @media (max-width: 700px) {
    .wcard { border-right: 0; }
    .wgrid { grid-template-columns: 1fr; }
    .wrow, .wh, .wcopy { min-height: 44px; }
    .wcopy { width: 44px; }
  }
</style>
