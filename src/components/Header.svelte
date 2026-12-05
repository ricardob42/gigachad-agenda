<script>
  import Icon from './Icon.svelte';
  import { app } from '../lib/store.svelte.js';
  import { streaks, streakLit } from '../lib/logic.js';

  const cur = $derived(streaks(app.data, app.today).cur);
  const lit = $derived(streakLit(app.data, app.today));
  const risk = $derived(!lit && cur > 0);
  const tip = $derived(lit ? `Current streak: ${cur} ${cur === 1 ? 'day' : 'days'}` : risk ? `Streak of ${cur} ${cur === 1 ? 'day' : 'days'} is at risk: finish today's tasks to keep it` : 'No active streak');
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
</script>

<header class="top">
  <div class="logo" aria-hidden="true"><Icon name="calendar" size={22} stroke={2.1} /></div>
  <div class="brand">
    <b>Gigachad<span> Agenda</span></b>
  </div>
  <div class="right">
    <div class="streak" class:off={!lit} role="img" aria-label={tip} title={tip}>
      <Icon name="flame" size={20} /><b class="mono">{cur}</b>{#if risk}<span class="atrisk">at risk</span>{/if}
    </div>
    <button class="btn pbtn" type="button" aria-label="Open command palette" onclick={() => (app.palette = true)}>
      <Icon name="search" size={16} />
      <kbd>{mac ? '⌘ K' : 'Ctrl K'}</kbd>
    </button>
  </div>
</header>

<style>
  .top {
    position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5;
    display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-3) 0;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
  }
  .logo {
    width: 40px; height: 40px; border-radius: var(--r-md); display: grid; place-items: center;
    background: var(--accent); color: var(--on-accent);
  }
  .brand b { display: block; font: 700 21px/1.05 var(--font-display); letter-spacing: -.02em; }
  .brand b span { font: 300 12px var(--font-body); letter-spacing: .24em; text-transform: uppercase; color: var(--tx2); margin-left: 2px; }
  .right { margin-left: auto; display: flex; align-items: center; gap: var(--sp-3); }
  .streak { display: inline-flex; align-items: center; gap: var(--sp-1); color: var(--accent); }
  .streak b { font-weight: 600; font-size: 15px; }
  .streak :global(svg) { fill: color-mix(in srgb, currentColor 30%, transparent); }
  .streak.off { color: var(--tx2); }
  .atrisk { font: 500 10.5px var(--font-mono); text-transform: uppercase; letter-spacing: .06em; color: var(--warn); border: 1px solid color-mix(in srgb, var(--warn) 45%, transparent); border-radius: 99px; padding: 1px 6px; }
  .pbtn { display: inline-flex; align-items: center; gap: var(--sp-2); }
  @media (max-width: 700px) { .pbtn kbd { display: none; } .pbtn { width: 44px; padding: 0; justify-content: center; } .right { gap: var(--sp-2); } }
</style>
