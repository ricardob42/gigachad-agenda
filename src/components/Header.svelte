<script>
  import Icon from './Icon.svelte';
  import { app, backupDue } from '../lib/store.svelte.js';
  import { streaks, streakLit } from '../lib/logic.js';

  const cur = $derived(streaks(app.data, app.today).cur);
  const lit = $derived(streakLit(app.data, app.today));
  const risk = $derived(!lit && cur > 0);
  const due = $derived(backupDue());
  const tip = $derived(lit ? `Current streak: ${cur} ${cur === 1 ? 'day' : 'days'}` : risk ? `Streak of ${cur} ${cur === 1 ? 'day' : 'days'} is at risk: finish today's tasks to keep it` : 'No active streak');
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
</script>

<header class="top">
  <div class="brand">Gigachad Agenda</div>
  <div class="right">
    <div class="streak" class:off={!lit} role="img" aria-label={tip} title={tip}>
      <span class="slabel mono">streak</span>
      <b class="mono">{cur}</b>
      {#if risk}<span class="atrisk">at risk</span>{/if}
    </div>
    {#if due}
      <span class="bdue" role="img" aria-label="Backup due" title="Backup due">
        <i aria-hidden="true"></i><span class="sr">Backup due</span>
      </span>
    {/if}
    <button class="cmdk" type="button" aria-label="Open command palette" onclick={() => (app.palette = true)}>
      <Icon name="search" size={16} />
      <kbd>{mac ? '⌘ K' : 'Ctrl K'}</kbd>
    </button>
  </div>
</header>

<style>
  .top {
    position: sticky; top: 0; z-index: 5;
    display: flex; align-items: center; gap: var(--sp-3);
    margin: 0 calc(var(--gutter) * -1); padding: var(--sp-3) var(--gutter);
    /* Contrast: --mat-regular (not ultrathin) so the 11px --tx2 .slabel and .atrisk stay legible over scrolled content; labels stay --tx2 to preserve hierarchy vs brand/streak value. */
    background: var(--mat-regular);
    border-bottom: var(--glass-edge);
    border-radius: var(--r-xl) var(--r-xl) 0 0;
    box-shadow: var(--spec-inset);
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .top { -webkit-backdrop-filter: var(--glass-regular); backdrop-filter: var(--glass-regular); }
  }
  .brand {
    font: 600 22px/1 var(--font-display); font-variation-settings: 'opsz' 72;
    letter-spacing: -.02em; white-space: nowrap;
  }
  .right { margin-left: auto; display: flex; align-items: center; gap: var(--sp-3); }
  .streak { display: inline-flex; align-items: center; gap: var(--sp-1); color: var(--accent); }
  .slabel { font-size: var(--fs-label); letter-spacing: .12em; text-transform: uppercase; color: var(--tx2); }
  .streak b { font-weight: 600; font-size: 15px; }
  .streak.off { color: var(--tx2); }
  .atrisk {
    font: 500 11px var(--font-mono); letter-spacing: .06em; text-transform: uppercase;
    color: var(--warn); border-bottom: 1px dashed var(--warn);
  }
  .bdue { width: 8px; height: 8px; display: inline-block; }
  .bdue i { display: block; width: 8px; height: 8px; background: var(--warn); border-radius: var(--r-xs); }
  .cmdk {
    display: inline-flex; align-items: center; gap: var(--sp-2);
    min-height: 40px; padding: 0 var(--sp-3); border-radius: var(--r-pill);
    border: 1px solid var(--line); background: var(--mat-clear); color: var(--tx2);
    box-shadow: var(--spec-inset);
    transition: border-color var(--dur-out) var(--ease), color var(--dur-out) var(--ease), background var(--dur-out) var(--ease), transform var(--dur-press) var(--spring-out);
  }
  @media (hover: hover) {
    .cmdk:hover { border-color: var(--line-2); background: var(--surface); color: var(--tx); }
  }
  .cmdk:active { transform: scale(.97); }
  .cmdk kbd { border: 0; background: none; padding: 0; color: inherit; }
  @media (max-width: 700px) {
    .brand { font-size: var(--fs-h2); }
    .cmdk { width: 44px; min-height: 44px; padding: 0; justify-content: center; }
    .cmdk kbd { display: none; }
    .right { gap: var(--sp-2); }
    .slabel { display: none; }
  }
</style>
