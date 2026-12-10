<script>
  import { onMount } from 'svelte';
  import { dismiss } from '../lib/store.svelte.js';

  let { t } = $props();
  const total = $derived(t.act ? 10000 : 3500);
  let left = 0, start = Date.now(), tid = 0;
  let hold = $state(false), out = $state(false);

  function kill() {
    if (out) return;
    out = true;
    clearTimeout(tid);
    setTimeout(() => dismiss(t.id), 200);
  }
  function enter() { clearTimeout(tid); left -= Date.now() - start; hold = true; }
  function leave() { start = Date.now(); tid = setTimeout(kill, left); hold = false; }
  function act() { if (out) return; kill(); t.act.run(); }

  onMount(() => { left = total; tid = setTimeout(kill, left); return () => clearTimeout(tid); });
</script>

<div class="toast {t.type}" class:out class:hold onmouseenter={enter} onmouseleave={leave} onpointerdown={enter} onpointerup={leave} onpointercancel={leave} role="presentation">
  <span class="ti">{t.type === 'success' ? '✓' : t.type === 'error' ? '!' : 'i'}</span>
  <span class="msg">{t.msg}</span>
  {#if t.act}<button type="button" class="btn sm" onclick={act}>{t.act.label}</button>{/if}
  {#if t.act}<i class="bar" style:animation-duration="{total}ms"></i>{/if}
</div>

<style>
  .toast {
    pointer-events: auto; position: relative; overflow: hidden; display: flex; align-items: center; gap: var(--sp-3);
    max-width: min(440px, 100%); padding: var(--sp-3) var(--sp-4); border-radius: var(--r-pill);
    border: var(--glass-edge);
    background: var(--mat-thick); box-shadow: var(--glass-shadow); font-size: 14px;
    animation: tin var(--dur-in) var(--spring-soft) both; transition: opacity .2s;
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .toast { -webkit-backdrop-filter: var(--glass-thick); backdrop-filter: var(--glass-thick); }
  }
  .toast.success { border-color: var(--good); }
  .toast.error { border-color: var(--danger); }
  .toast.out { pointer-events: none; opacity: 0; }
  .ti {
    width: 22px; height: 22px; border-radius: var(--r-xs); display: grid; place-items: center; flex: none;
    font: 700 12px var(--font-mono); border: 1px solid var(--line-2); color: var(--tx2);
  }
  .success .ti { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
  .error .ti { color: var(--danger); border-color: var(--danger); }
  .msg { flex: 1; min-width: 0; }
  .btn { color: var(--accent); font-weight: 600; }
  .bar { position: absolute; left: 0; bottom: 0; height: 3px; width: 100%; background: var(--accent); transform-origin: left; animation: tbar linear forwards; }
  .hold .bar { animation-play-state: paused; }
  @keyframes tin { from { opacity: 0; transform: translateY(8px) scale(.98); } }
  @keyframes tbar { to { transform: scaleX(0); } }
</style>
