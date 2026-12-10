<script>
  import { fade } from 'svelte/transition';
  import { app } from '../lib/store.svelte.js';
  import { modal } from '../lib/actions.js';
  import { dayLabel, fRem, fmtMMSS } from '../lib/logic.js';
  import { showFocus, closeFocus, toggleFocus, resetFocus, setFocusDuration, completeFocusTask, focusTaskExists, focusTaskDone } from '../lib/focus.svelte.js';

  const f = $derived(app.focus);
  const rem = $derived(f ? fRem(f, app.now) : 0);
  const frac = $derived(f ? (f.status === 'done' ? 1 : rem / (f.dur * 60000)) : 0);
  const elapsed = $derived(Math.round((1 - frac) * 100));
  const sub = $derived(!f ? '' : f.status === 'idle' ? `Ready. ${f.dur} minutes.` : f.status === 'running' ? 'Focus.' : f.status === 'paused' ? 'Paused.' : 'Session complete.');
  const go = $derived(!f ? '' : f.status === 'running' ? 'Pause' : f.status === 'paused' ? 'Resume' : f.status === 'done' ? 'Start again' : 'Start');
  const canComplete = $derived(!!f && f.status === 'done' && focusTaskExists() && !focusTaskDone());
  const showPill = $derived(!!f && !app.focusOpen && (f.status === 'running' || f.status === 'done'));
</script>

{#if app.focusOpen && f}
  <div class="fbd" transition:fade|global={{ duration: 140 }} role="presentation">
    <div class="fcard" role="dialog" aria-modal="true" aria-labelledby="ft" use:modal={{ initial: '.go' }}>
      <div class="fk">{dayLabel(f.k)}</div>
      <h2 id="ft">{f.title}</h2>
      <div class="time" role="timer" aria-live="off">{fmtMMSS(rem)}</div>
      <div class="ribbon {f.status}" role="img" aria-label="{elapsed}% of the session elapsed">
        <i style:width="{elapsed}%"></i>
      </div>
      <div class="sub" aria-live="polite">{sub}</div>
      <div class="dur" role="group" aria-label="Duration">
        {#each [5, 15, 25, 45] as m}<button type="button" aria-pressed={f.dur === m} onclick={() => setFocusDuration(m)}>{m} min</button>{/each}
      </div>
      <div class="bt">
        <button type="button" class="btn pri go" onclick={toggleFocus}>{go}</button>
        {#if canComplete}<button type="button" class="btn" onclick={completeFocusTask}>Mark complete</button>{/if}
      </div>
      <div class="sec">
        <button type="button" class="btn" onclick={resetFocus}>Reset</button>
        <button type="button" class="btn" onclick={closeFocus}>Back to schedule</button>
      </div>
    </div>
  </div>
{/if}

{#if showPill}
  <button type="button" class="fpill mono" class:raise={!!app.day} onclick={showFocus}
    aria-label={f.status === 'done' ? 'Focus session complete. Open timer.' : `Focus session running, ${fmtMMSS(rem)} left. Open timer.`}>
    {f.status === 'done' ? 'Focus done' : fmtMMSS(rem)}
  </button>
{/if}

<style>
  .fbd { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; padding: var(--sp-4); background: var(--scrim-glass); }
  .fcard {
    width: 100%; max-width: 460px; max-height: calc(100dvh - 32px); overflow: auto; padding: var(--sp-5);
    border-radius: var(--r-xl); border: var(--glass-edge); background: var(--mat-thick);
    box-shadow: var(--spec-inset), var(--glass-shadow); display: grid; gap: var(--sp-3); text-align: left; animation: up var(--dur-in) var(--spring-soft);
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .fcard { -webkit-backdrop-filter: var(--glass-thick); backdrop-filter: var(--glass-thick); }
  }
  @keyframes up { from { opacity: 0; transform: translateY(10px) scale(.98); } }
  .fk { font: 500 11px var(--font-mono); letter-spacing: .1em; text-transform: uppercase; color: var(--tx2); }
  h2 { font-family: var(--font-display); font-size: 26px; line-height: 1.1; font-variation-settings: 'opsz' 72; overflow-wrap: anywhere; }
  .time { font: 500 var(--fs-timer) var(--font-mono); font-variant-numeric: tabular-nums; letter-spacing: -.04em; line-height: 1; padding-top: var(--sp-2); }
  .ribbon { height: 3px; background: var(--surface-3); overflow: hidden; }
  .ribbon i { display: block; height: 100%; width: 0; background: var(--accent); transition: width .25s linear, background .3s; }
  .ribbon.paused i { background: var(--warn); }
  .ribbon.done i { background: var(--good); }
  .sub { font-size: 13px; color: var(--tx2); min-height: 20px; }
  .dur, .bt, .sec { display: flex; gap: var(--sp-2); flex-wrap: wrap; }
  .dur button {
    min-height: 40px; padding: 0 var(--sp-3); border-radius: var(--r-pill);
    border: 1px solid var(--line-ctl); background: var(--mat-clear);
    box-shadow: var(--spec-inset);
    font: 500 12px var(--font-mono); color: var(--tx2);
    transition: background var(--dur-out) var(--ease), border-color var(--dur-out) var(--ease), color var(--dur-out) var(--ease), transform var(--dur-press) var(--spring-out);
  }
  @media (hover: hover) {
    .dur button:hover:not(:disabled) { border-color: var(--line-2); background: var(--surface-3); color: var(--tx); }
  }
  .dur button:active:not(:disabled) { transform: scale(.97); transition-duration: var(--dur-press); }
  .dur button[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--on-accent); box-shadow: var(--spec-hi); }
  @media (hover: hover) {
    .dur button[aria-pressed='true']:hover:not(:disabled) { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
  }
  .bt { padding-top: var(--sp-2); }
  .sec { padding-top: var(--sp-3); border-top: 1px solid var(--line); }
  .fpill {
    position: fixed; right: calc(var(--sp-4) + env(safe-area-inset-right, 0px)); bottom: calc(var(--sp-4) + var(--nav-h)); z-index: 35;
    min-height: 44px; padding: 0 var(--sp-4); border-radius: var(--r-pill);
    border: var(--glass-edge); background: var(--mat-thick); color: var(--accent);
    font: 500 13px var(--font-mono); box-shadow: var(--spec-inset), var(--glass-shadow-sm); animation: up var(--dur-in) var(--spring-soft);
    transition: border-color var(--dur-out) var(--ease), color var(--dur-out) var(--ease), transform var(--dur-press) var(--spring-out);
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .fpill { -webkit-backdrop-filter: var(--glass-thick); backdrop-filter: var(--glass-thick); }
  }
  @media (hover: hover) {
    .fpill:hover { border-color: var(--accent); }
  }
  .fpill:active { transform: scale(.97); transition-duration: var(--dur-press); }
  @media (max-width: 700px) {
    .fpill.raise { bottom: calc(var(--sp-6) * 2 + env(safe-area-inset-bottom, 0px)); }
    .dur button { min-height: 44px; }
  }
</style>
