<script>
  import Header from './components/Header.svelte';
  import Tabs from './components/Tabs.svelte';
  import MonthView from './components/MonthView.svelte';
  import WeekView from './components/WeekView.svelte';
  import RoutinesView from './components/RoutinesView.svelte';
  import LookView from './components/LookView.svelte';
  import BackupView from './components/BackupView.svelte';
  import StatsView from './components/StatsView.svelte';
  import DayModal from './components/DayModal.svelte';
  import Focus from './components/Focus.svelte';
  import CommandPalette from './components/CommandPalette.svelte';
  import ConfirmDialog from './components/ConfirmDialog.svelte';
  import Toasts from './components/Toasts.svelte';
  import { app, closeTop, stepNav, thisMonth, thisWeek } from './lib/store.svelte.js';
  import { THEMES, swipeDir } from './lib/logic.js';

  const bgUrl = $derived(app.bg[app.vw <= 700 ? 'mobile' : 'desktop']);
  const overlay = $derived(!!(app.day || app.palette || app.focusOpen || app.confirm));
  const notCurrentMonth = $derived(app.month.getFullYear() !== app.today.getFullYear() || app.month.getMonth() !== app.today.getMonth());

  $effect(() => {
    const t = THEMES.find((x) => x.id === app.prefs.theme) || THEMES[0];
    document.documentElement.dataset.theme = t.id;
    document.documentElement.style.setProperty('--bg-image-opacity', String(1 - app.prefs.dim / 100));
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', t.color);
  });
  $effect(() => { document.body.style.overflow = overlay ? 'hidden' : ''; });
  // Overlays join history so the system back gesture closes the topmost one instead of exiting the app.
  $effect(() => {
    if (overlay) { if (!history.state?.ovl) history.pushState({ ovl: true }, ''); }
    else if (history.state?.ovl) history.back();
  });
  function onpopstate() { if (overlay) closeTop(); }

  const typing = (t) => !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);

  function onkeydown(e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key && e.key.toLowerCase() === 'k') { e.preventDefault(); app.palette = !app.palette; return; }
    if (e.key === 'Escape') { if (closeTop()) e.preventDefault(); return; }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e.target) && !overlay) { e.preventDefault(); app.palette = true; return; }
    if (overlay || (app.tab !== 'calendar' && app.tab !== 'week') || e.target.closest?.('.hgrid') || typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft') stepNav(-1);
    else if (e.key === 'ArrowRight') stepNav(1);
    else if (e.key === 't' || e.key === 'T') (app.tab === 'week' ? thisWeek : thisMonth)();
  }

  let sx = 0, sy = 0, swiping = false;
  function touchstart(e) {
    swiping = e.touches.length === 1 && !(e.target.closest && e.target.closest('input,textarea'));
    if (swiping) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
  }
  function touchend(e) {
    if (!swiping) return;
    swiping = false;
    const t = e.changedTouches[0];
    if (!t || overlay || (app.tab !== 'calendar' && app.tab !== 'week')) return;
    const d = swipeDir(t.clientX - sx, t.clientY - sy);
    if (d) stepNav(d);
  }
</script>

<svelte:window bind:innerWidth={app.vw} {onkeydown} {onpopstate} ontouchstart={touchstart} ontouchend={touchend} />

<div class="bgimg" class:on={!!bgUrl} style:background-image={bgUrl ? `url("${bgUrl}")` : null} aria-hidden="true"></div>

<div class="app" class:hasbg={!!bgUrl}>
  <div class="sheetbg" aria-hidden="true"></div>
  <Header />
  <Tabs />
  <main>
    {#if app.tab === 'calendar'}<MonthView />
    {:else if app.tab === 'week'}<WeekView />
    {:else if app.tab === 'routines'}<RoutinesView />
    {:else if app.tab === 'look'}<LookView />
    {:else if app.tab === 'backup'}<BackupView />
    {:else if app.tab === 'stats'}<StatsView />
    {/if}
  </main>
</div>

{#if app.vw <= 700 && app.tab === 'calendar' && notCurrentMonth}
  <button type="button" class="ftoday" onclick={thisMonth}>Today</button>
{/if}

{#if app.day}{#key app.day}<DayModal />{/key}{/if}
<Focus />
{#if app.palette}<CommandPalette />{/if}
{#if app.confirm}<ConfirmDialog />{/if}
<Toasts />

<style>
  .bgimg {
    position: fixed; inset: 0; z-index: -1; background-size: cover; background-position: center;
    opacity: 0; transition: opacity .4s var(--ease); pointer-events: none;
  }
  .bgimg.on { opacity: var(--bg-image-opacity); }
  .ftoday {
    /* z-index 15: above page content, at the mobile dock's level (Tabs 15)
       and below every overlay (DayModal 20, Focus/Fpill 30/35, palette 50,
       confirm 70), so .ftoday never floats over an open sheet/dialog. */
    position: fixed; left: 50%; bottom: calc(var(--nav-h) + 12px); transform: translateX(-50%); z-index: 15;
    min-height: 44px; padding: 0 var(--sp-4); border-radius: var(--r-pill);
    border: 1px solid var(--accent); background: var(--mat-thick); color: var(--accent);
    font: 500 12px var(--font-mono); letter-spacing: .08em; text-transform: uppercase;
    box-shadow: var(--glass-shadow-sm), var(--spec-inset);
    animation: ftin var(--dur-in) var(--spring-out) both;
    transition: transform var(--dur-press) var(--spring-out);
  }
  .ftoday:active { transform: translateX(-50%) scale(.97); }
  @keyframes ftin { from { opacity: 0; transform: translateX(-50%) translateY(8px) scale(.98); } }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .ftoday { -webkit-backdrop-filter: var(--glass-thick); backdrop-filter: var(--glass-thick); }
  }
</style>
