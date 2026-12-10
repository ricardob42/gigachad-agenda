<script>
  import { tick } from 'svelte';
  import { fade } from 'svelte/transition';
  import Icon from './Icon.svelte';
  import { app, goView, goMonth, goDay, goToday, stepNav, thisMonth, thisWeek, setTheme, addTask, todayKey, toast, downloadBackup, loadStarter, excuseRange } from '../lib/store.svelte.js';
  import { openFocus } from '../lib/focus.svelte.js';
  import { modal } from '../lib/actions.js';
  import { MON, MS, THEMES, dayLabel, parse, rankCmds, parseDateQuery, parseQuickAdd, searchEntries, dayStat } from '../lib/logic.js';

  const after = async (fn) => { await tick(); fn(); };
  const byId = (id) => document.getElementById(id);

  const CMDS = [
    { icon: 'calendar', sec: 'Navigate', label: 'Go to Calendar', kw: 'calendar month view', run: () => goView('calendar') },
    { icon: 'week', sec: 'Navigate', label: 'Go to Week', kw: 'agenda week view', run: () => goView('week') },
    { icon: 'routines', sec: 'Navigate', label: 'Go to Routines', kw: 'schedule recurring', run: () => goView('routines') },
    { icon: 'look', sec: 'Navigate', label: 'Go to Appearance', kw: 'appearance background image wallpaper theme palette', run: () => goView('look') },
    { icon: 'backup', sec: 'Navigate', label: 'Go to Backup', kw: 'export import restore', run: () => goView('backup') },
    { icon: 'stats', sec: 'Navigate', label: 'Go to Stats', kw: 'streak heatmap statistics', run: () => goView('stats') },
    { icon: 'check', sec: 'Navigate', label: "Open today's schedule", kw: 'day modal tasks', run: goToday },
    { icon: 'focus', sec: 'Navigate', label: 'Jump to today', hint: 'T', kw: 'current month week', run: () => { if (app.tab === 'week') thisWeek(); else { goView('calendar'); thisMonth(); } } },
    { icon: 'left', sec: 'Navigate', label: 'Previous month / week', hint: '←', kw: 'back earlier', run: () => stepNav(-1) },
    { icon: 'right', sec: 'Navigate', label: 'Next month / week', hint: '→', kw: 'forward later', run: () => stepNav(1) },
    { icon: 'plus', sec: 'Actions', label: 'New routine', kw: 'create add form', run: () => { goView('routines'); after(() => { const el = byId('routine-name'); el?.scrollIntoView({ block: 'center' }); el?.focus(); }); } },
    { icon: 'backup', sec: 'Actions', label: 'Export backup', kw: 'download save json', run: downloadBackup },
    { icon: 'backup', sec: 'Actions', label: 'Import backup', kw: 'restore upload json', run: () => { goView('backup'); after(() => byId('backup-file')?.click()); } },
    { icon: 'routines', sec: 'Actions', label: 'Restore starter schedule', kw: 'defaults 21 routines starter reset', run: () => { goView('backup'); loadStarter(); } },
    { icon: 'routines', sec: 'Actions', label: 'Show archived routines', kw: 'archive hidden', run: () => { goView('routines'); after(() => { const el = byId('archived-card'); if (el) el.scrollIntoView({ block: 'start' }); else toast('No archived routines.', 'info'); }); } },
    { icon: 'rest', sec: 'Actions', label: "Excuse today's routines", kw: 'sick sickness injury emergency rest skip excused', run: () => excuseRange(todayKey(), todayKey()) },
    { icon: 'focus', sec: 'Actions', label: 'Start a focus timer', kw: 'pomodoro focus', run: () => { const st = dayStat(app.data, app.today); const nx = st.t.find((x) => x.state === 'open'); if (nx) openFocus(todayKey(), nx.id, nx.title); else toast('No open tasks today — nothing to time.', 'info'); } },
    { icon: 'look', sec: 'Actions', label: "Write today's note", kw: 'journal note diary', run: () => { goToday(); after(() => byId('day-note')?.focus()); } },
    ...THEMES.map((t) => ({ icon: 'look', sec: 'Themes', label: `Theme: ${t.name}`, kw: 'palette color appearance', run: () => setTheme(t.id) })),
  ];

  let query = $state(''), idx = $state(0), listEl;

  const items = $derived.by(() => {
    const q = query, out = [];
    const quick = parseQuickAdd(q);
    if (quick) out.push({ icon: 'plus', label: `Add “${quick.title}” to today`, hint: quick.time, run: () => { addTask(todayKey(), quick.time, quick.title); toast('Task added to today.', 'success'); } });
    parseDateQuery(q, app.month.getFullYear(), app.month.getMonth()).forEach((r) => {
      out.push(r.kind === 'month'
        ? { icon: 'calendar', label: `Go to ${MON[r.m]} ${r.y}`, hint: 'Date', run: () => goMonth(r.y, r.m) }
        : { icon: 'check', label: `Open ${MS[r.m]} ${r.d}, ${r.y}`, hint: 'Date', run: () => goDay(r.y, r.m, r.d) });
    });
    out.push(...rankCmds(q, CMDS));
    if (!q.trim().startsWith('+')) searchEntries(app.data, q).forEach((e) => {
      const d = parse(e.k);
      out.push({ icon: 'search', label: e.text, hint: `${e.kind === 'note' ? 'Note · ' : ''}${dayLabel(e.k)}`, run: () => goDay(d.getFullYear(), d.getMonth(), d.getDate()) });
    });
    return out;
  });

  function close() { app.palette = false; }
  async function run(i) {
    const c = items[i];
    if (!c) return;
    close();
    await tick();
    c.run();
  }
  function mark() { tick().then(() => listEl?.querySelectorAll('.pit')[idx]?.scrollIntoView?.({ block: 'nearest' })); }
  function onkeydown(e) {
    const n = items.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; mark(); } }
    else if ((e.key === 'Home' || e.key === 'End') && e.target.tagName === 'INPUT' && n) { e.preventDefault(); idx = e.key === 'Home' ? 0 : n - 1; mark(); }
    else if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); run(idx); }
  }
</script>

<div class="pal" transition:fade|global={{ duration: 120 }} onmousedown={(e) => { if (e.target === e.currentTarget) close(); }} role="presentation">
  <div class="pbox" role="dialog" aria-modal="true" aria-label="Command palette" use:modal tabindex="-1" {onkeydown}>
    <div class="prow">
      <input type="text" role="combobox" aria-expanded="true" aria-controls="plist" aria-autocomplete="list" aria-label="Command" aria-activedescendant={items.length ? 'pit' + idx : undefined}
        placeholder="Type a command, a date, or + to add a task" autocomplete="off" spellcheck="false" bind:value={query} oninput={() => (idx = 0)} />
      <button class="btn sm esc" type="button" aria-label="Close command palette" onclick={close}><kbd>Esc</kbd></button>
    </div>
    <ul class="plist" id="plist" role="listbox" aria-label="Commands" bind:this={listEl}>
      {#if !items.length}<li class="pempty" role="presentation">No matching commands.</li>{/if}
      {#each items as c, i}
        {#if c.sec && !query.trim() && (i === 0 || items[i - 1].sec !== c.sec)}
          <li class="psec" role="presentation" aria-hidden="true">{c.sec}</li>
        {/if}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <li id="pit{i}" class="pit" class:sel={i === idx} role="option" aria-selected={i === idx} onmousemove={() => { if (idx !== i) idx = i; }} onclick={() => run(i)}>
          <span class="pic"><Icon name={c.icon} size={16} /></span>
          <span class="plb">{c.label}</span>
          {#if c.hint}<span class="phn">{c.hint}</span>{/if}
        </li>
      {/each}
    </ul>
    <div class="pft"><span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></div>
  </div>
</div>

<style>
  .pal { position: fixed; inset: 0; z-index: 50; display: flex; align-items: flex-start; justify-content: center; padding: calc(var(--sp-6) + env(safe-area-inset-top, 0px)) var(--sp-4) var(--sp-4); background: var(--scrim-glass); }
  .pbox {
    width: 100%; max-width: 580px; max-height: calc(100dvh - 96px); display: flex; flex-direction: column; overflow: hidden;
    border-radius: var(--r-xl); border: var(--glass-edge); background: var(--mat-thick);
    box-shadow: var(--spec-inset), var(--glass-shadow); animation: pin var(--dur-in) var(--spring-soft);
  }
  @supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .pbox { -webkit-backdrop-filter: var(--glass-thick); backdrop-filter: var(--glass-thick); }
  }
  @keyframes pin { from { opacity: 0; transform: translateY(-8px) scale(.98); } }
  .prow { display: flex; gap: var(--sp-2); padding: var(--sp-3); border-bottom: 1px solid var(--line-2); }
  .prow input { flex: 1; min-width: 0; background: var(--mat-clear); border-radius: var(--r-pill); }
  .plist { list-style: none; margin: 0; padding: var(--sp-2); overflow: auto; display: grid; gap: 1px; }
  .psec {
    padding: var(--sp-2) var(--sp-2) var(--sp-1); border-bottom: 1px solid var(--line);
    font: 500 11px var(--font-mono); letter-spacing: .1em; text-transform: uppercase; color: var(--tx2);
  }
  .pit { display: flex; align-items: center; gap: var(--sp-3); min-height: 44px; padding: 0 var(--sp-2); cursor: pointer; }
  .pit { border-radius: var(--r-sm); }
  .pit.sel { background: var(--mat-clear); }
  .pit.sel .plb { text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 2px; text-underline-offset: 4px; }
  .pic { width: 20px; display: grid; place-items: center; color: var(--tx2); }
  .plb { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }
  .phn { font: 500 11px var(--font-mono); color: var(--tx2); }
  .pempty { padding: var(--sp-5); text-align: center; color: var(--tx2); }
  .pft { display: flex; gap: var(--sp-4); padding: var(--sp-2) var(--sp-3); border-top: 1px solid var(--line); font-size: 12px; color: var(--tx2); }
  .pbox kbd { background: var(--mat-clear); border-radius: var(--r-sm); }
  @media (max-width: 700px) { .esc, .pft { display: none; } .pal { padding-top: calc(var(--sp-4) + env(safe-area-inset-top, 0px)); } }
</style>
