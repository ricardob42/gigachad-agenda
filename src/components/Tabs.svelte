<script>
  import Icon from './Icon.svelte';
  import { app, setTab } from '../lib/store.svelte.js';

  const TABS = [['calendar', 'Calendar'], ['week', 'Week'], ['routines', 'Routines'], ['look', 'Appearance'], ['backup', 'Backup'], ['stats', 'Stats']];

  function onkeydown(e) {
    const btns = [...e.currentTarget.querySelectorAll('[role=tab]')], i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    const n = e.key === 'ArrowRight' ? (i + 1) % btns.length : e.key === 'ArrowLeft' ? (i - 1 + btns.length) % btns.length : e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault();
    btns[n].focus();
    btns[n].click();
  }
</script>

<div class="tabs" role="tablist" aria-label="Views" tabindex="-1" {onkeydown}>
  {#each TABS as [id, label], i}
    <button type="button" class="tab" role="tab" id="t-{id}" aria-controls="view-{id}" aria-selected={app.tab === id} tabindex={app.tab === id ? 0 : -1} onclick={() => setTab(id)}>
      <span class="idx mono" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      <Icon name={id} size={20} />
      <span>{label}</span>
    </button>
  {/each}
</div>

<style>
  .tabs {
    display: flex; gap: 0; width: 100%; max-width: 100%;
    /* padding-block gives the :focus-visible ring (2px outline + 2px offset)
       room inside the overflow-x scrollport on desktop; the negative
       margin-block cancels it so tab/flow positions/heights stay identical.
       Mobile dock below overrides padding and resets margin to 0. */
    margin: calc(var(--sp-1) * -1) 0; padding: var(--sp-1) 0; border-radius: 0; border: 0; border-bottom: 1px solid var(--line);
    background: none; overflow-x: auto; scrollbar-width: none;
  }
  .tabs::-webkit-scrollbar { display: none; }
  .tab {
    position: relative; min-height: 48px; padding: 0 var(--sp-4);
    border: 0; border-radius: var(--r-pill); background: transparent;
    display: inline-flex; align-items: center; gap: var(--sp-2);
    font-weight: 500; font-size: 13px; color: var(--tx2); white-space: nowrap;
    transition: color var(--dur-out) var(--ease), background var(--dur-out) var(--ease), transform var(--dur-press) var(--spring-out);
  }
  @media (hover: hover) {
    .tab:hover { color: var(--tx); background: var(--mat-clear); }
  }
  .tab:active { transform: scale(.97); }
  .tab[aria-selected='true'] { color: var(--tx); }
  .idx { font-size: 11px; letter-spacing: .06em; color: var(--tx2); }
  .tab :global(svg) { display: none; }
  .tab::after {
    /* bottom reaches the .tabs border-bottom across the padding-block above. */
    content: ''; position: absolute; left: var(--sp-4); right: var(--sp-4); bottom: calc(-1px - var(--sp-1)); height: 2px;
    background: var(--accent); transform: scaleX(0); transform-origin: left;
    transition: transform var(--dur-in) var(--spring-soft);
  }
  .tab[aria-selected='true']::after { transform: scaleX(1); }

  @media (max-width: 700px) {
    .tabs {
      position: fixed; z-index: 15; left: 12px; right: 12px; width: auto;
      bottom: calc(12px + env(safe-area-inset-bottom, 0px)); height: 60px;
      margin: 0; justify-content: space-between; gap: var(--sp-1);
      padding: var(--sp-1);
      border: var(--glass-edge); border-radius: var(--r-pill);
      background: var(--mat-regular);
      box-shadow: var(--glass-shadow-sm), var(--spec-inset);
    }
    @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .tabs { -webkit-backdrop-filter: var(--glass-regular); backdrop-filter: var(--glass-regular); }
    }
    .tab {
      flex: 1; min-width: 0; min-height: 52px; padding: 0;
      flex-direction: column; justify-content: center; gap: 2px; font-size: 11px;
    }
    @media (hover: hover) {
      .tab:hover { background: var(--mat-clear); }
    }
    .idx { display: none; }
    .tab :global(svg) { display: block; }
    .tab::after { left: 28%; right: 28%; bottom: auto; top: 0; }
  }
</style>
