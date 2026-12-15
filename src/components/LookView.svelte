<script>
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';
  import { app, setTheme, setDim, pickBg, clearBg } from '../lib/store.svelte.js';
  import { THEMES } from '../lib/logic.js';

  const KINDS = [['desktop', 'Desktop', 'Screens wider than 700px.'], ['mobile', 'Mobile', 'Screens 700px wide or narrower.']];
  const hasBg = $derived(!!(app.bg.desktop || app.bg.mobile));

  // Roving tabindex, same keyboard model as the accent swatches in Routines.
  function themeKey(e) {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const i = THEMES.findIndex((t) => t.id === app.prefs.theme);
    const n = (i + dir + THEMES.length) % THEMES.length;
    setTheme(THEMES[n].id);
    tick().then(() => e.currentTarget.querySelectorAll('[role=radio]')[n]?.focus());
  }
</script>

<div class="view" id="view-look" role="tabpanel" aria-labelledby="t-look">
  <h1 class="vh">Appearance</h1>

  <section class="sec">
    <h2 class="k">Palette</h2>
    <div class="themes" role="radiogroup" tabindex="-1" aria-label="Color palette" onkeydown={themeKey}>
      {#each THEMES as t}
        <button type="button" role="radio" class="theme" aria-checked={app.prefs.theme === t.id} tabindex={app.prefs.theme === t.id ? 0 : -1} onclick={() => setTheme(t.id)}>
          <span class="strip" style:background={t.color} aria-hidden="true">
            <i class="p" style:background={t.panel}></i>
            <i class="a" style:background={t.accent}></i>
          </span>
          <span class="tn">{t.name}</span>
          <span class="sel mono">{app.prefs.theme === t.id ? 'selected' : ''}</span>
        </button>
      {/each}
    </div>
  </section>

  <section class="sec">
    <h2 class="k">Backgrounds</h2>
    <div class="bgcards">
      {#each KINDS as [kind, label, hint]}
        <div class="plate">
          <div class="plate-head"><h2>{label}</h2><span class="hint">{hint}</span></div>
          <div class="prev {kind}" style:background-image={app.bg[kind] ? `url("${app.bg[kind]}")` : null}>{#if !app.bg[kind]}No image set{/if}</div>
          <div class="f">
            <label class="btn pick" class:disabled={!app.bg.available}>
              Choose image
              <input type="file" accept="image/*" disabled={!app.bg.available} onchange={(e) => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''; pickBg(kind, f); }} />
            </label>
            <button type="button" class="btn" disabled={!app.bg[kind] || !app.bg.available} onclick={() => clearBg(kind)}>Clear</button>
          </div>
        </div>
      {/each}
    </div>
  </section>

  <section class="sec">
    <h2 class="k">Dimming</h2>
    <div class="f dim">
      <input type="range" min="0" max="60" step="1" value={app.prefs.dim} disabled={!hasBg} aria-label="Image dimming" oninput={(e) => setDim(+e.currentTarget.value)} />
      <span class="mono">{app.prefs.dim}%</span>
    </div>
    <p class="empty">{hasBg ? 'How much the background image is dimmed. It stays visible behind the sheet and around it.' : 'Choose a background image to adjust this.'}</p>
  </section>

  {#if !app.bg.available}<p class="empty warn" role="status">Cache Storage is unavailable in this browser. Backgrounds cannot be saved here, but the app keeps working.</p>{/if}
  <p class="empty lock"><Icon name="lock" size={16} />Stored locally in your browser only — never uploaded to any server.</p>
</div>

<style>
  .sec { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: var(--sp-4); align-items: start; }
  .sec .k { padding-top: 4px; }
  .themes { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: var(--sp-3); }
  .theme {
    display: grid; gap: var(--sp-1); padding: var(--sp-2) var(--sp-2) var(--sp-2) 0;
    border: 0; border-bottom: 2px solid transparent; background: none; text-align: left;
    transition: border-color .15s;
  }
  .theme:hover { border-bottom-color: var(--line-2); }
  .theme[aria-checked='true'] { border-bottom-color: var(--accent); }
  .strip { height: 56px; display: flex; flex-direction: column; justify-content: flex-end; gap: 3px; padding: var(--sp-2); border: 1px solid var(--line); border-radius: var(--r-sm); }
  .strip i { display: block; height: 8px; }
  .strip .p { width: 72%; }
  .strip .a { width: 34%; height: 6px; }
  .tn { font: 600 15px var(--font-display); }
  .sel { min-height: 1em; font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--accent); }
  .bgcards { display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-4); }
  .plate-head { display: flex; align-items: baseline; gap: var(--sp-2); flex-wrap: wrap; }
  .plate-head h2 { font-size: var(--fs-body); }
  .prev {
    aspect-ratio: 16 / 9; margin: var(--sp-3) 0; border: 1px solid var(--line); border-radius: var(--r-md); overflow: hidden;
    background: var(--surface) center / cover no-repeat; display: grid; place-items: center; color: var(--tx2); font-size: 13px;
  }
  .prev.mobile { width: min(150px, 100%); aspect-ratio: 9 / 16; margin-inline: auto; }
  .dim { gap: var(--sp-3); } .dim input { flex: 1; min-width: 160px; }
  .sec > .empty { grid-column: 2; }
  .lock { display: flex; gap: var(--sp-2); align-items: center; margin-top: var(--sp-4); }
  .warn { color: var(--warn); margin-top: var(--sp-4); }
  @media (max-width: 980px) { .themes { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 700px) {
    .sec { grid-template-columns: 1fr; gap: var(--sp-2); }
    .sec .k { padding-top: 0; }
    .sec > .empty { grid-column: 1; }
    .bgcards { grid-template-columns: 1fr; }
    .themes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
