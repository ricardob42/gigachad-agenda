<script>
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';
  import { app, submitRoutine, removeRoutine, toggleArchive, reorderRoutines, stepRoutine, toast, excuseRange, todayKey } from '../lib/store.svelte.js';
  import { ACC, DW, freqLabel, splitRoutines, moveRel, REST_MAX_DAYS } from '../lib/logic.js';

  const lists = $derived(splitRoutines(app.data.routines));
  let name = $state(''), time = $state('09:00'), days = $state([]), accent = $state(''), editingId = $state(null), msg = $state('');
  let nameEl, timeEl, daysEl, listEl;
  let restFrom = $state(todayKey()), restTo = $state(todayKey());
  // Crossing midnight while this tab is open must not excuse yesterday by default.
  let lastToday = todayKey();
  $effect(() => {
    const t = todayKey();
    if (t !== lastToday) { if (restFrom === restTo && restFrom < t) restFrom = restTo = t; lastToday = t; }
  });

  const accents = ['', ...ACC];
  const cap = (c) => (c ? c.charAt(0).toUpperCase() + c.slice(1) : 'Automatic');
  const runDays = (r) => `Runs ${DW.filter((_, d) => r.days.includes(d)).join(', ')}`;

  // drop the edit if the routine disappeared (e.g. imported backup)
  $effect(() => { if (editingId && !app.data.routines.some((r) => r.id === editingId)) reset(); });

  function reset() { editingId = null; name = ''; time = '09:00'; days = []; accent = ''; }
  function toggleDay(i) { days = days.includes(i) ? days.filter((x) => x !== i) : [...days, i]; }
  function submit() {
    const err = submitRoutine(editingId, { name, time, days, accent });
    if (err) {
      msg = err;
      // Send focus to the field that failed instead of leaving it at the end of the row.
      if (!name.trim()) nameEl?.focus();
      else if (!days.length) daysEl?.querySelector('.dayb')?.focus();
      else timeEl?.focus();
      return;
    }
    msg = editingId ? '' : 'Routine added.';
    reset();
  }
  function startEdit(r) {
    editingId = r.id; name = r.name; time = r.time; days = [...r.days]; accent = r.accent || ''; msg = '';
    nameEl?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    nameEl?.focus(); nameEl?.select();
  }
  function accKey(e) {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    accent = accents[(accents.indexOf(accent) + dir + accents.length) % accents.length];
    tick().then(() => e.currentTarget.querySelector('[aria-checked=true]')?.focus());
  }

  /* reorder: pointer drag on the grip, or arrow keys */
  let drag = $state(null); // {id, y0, dy, tgt, rects}
  function down(e, id) {
    if (e.button > 0) return;
    e.preventDefault();
    // Rows do not move while a drag is in flight (only the dragged row translates),
    // so measure the drop targets once instead of on every pointermove.
    const rects = [];
    listEl.querySelectorAll('[data-rid]').forEach((li) => {
      if (li.dataset.rid === id) return;
      const q = li.getBoundingClientRect();
      rects.push({ id: li.dataset.rid, top: q.top, bottom: q.bottom, mid: q.top + q.height / 2 });
    });
    drag = { id, y0: e.clientY, dy: 0, tgt: null, rects };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  }
  function move(e) {
    if (!drag) return;
    let tgt = null;
    for (const q of drag.rects) {
      if (e.clientY >= q.top && e.clientY <= q.bottom) { tgt = { id: q.id, after: e.clientY > q.mid }; break; }
    }
    drag.dy = e.clientY - drag.y0;
    drag.tgt = tgt;
  }
  function up(ok) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (ok && d.tgt) reorderRoutines(moveRel(app.data.routines, d.id, d.tgt.id, d.tgt.after));
  }
  async function gripKey(e, id) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const r = stepRoutine(id, e.key === 'ArrowUp' ? -1 : 1);
    if (!r) return;
    await tick();
    listEl.querySelector(`[data-rid="${id}"] .grip`)?.focus();
    toast(`Moved to position ${r.pos} of ${r.total}.`, 'info');
  }
</script>

{#snippet routine(r, arch)}
  <li
    class="ri {r.accent ? 'a-' + r.accent : ''}" class:arch class:editing={r.id === editingId} class:dragging={drag?.id === r.id}
    class:drop-before={drag?.tgt?.id === r.id && !drag.tgt.after} class:drop-after={drag?.tgt?.id === r.id && drag.tgt.after}
    data-rid={r.id} style:transform={drag?.id === r.id ? `translateY(${drag.dy}px)` : null}
  >
    {#if !arch}
      <button
        type="button" class="grip" aria-label="Reorder {r.name}. Drag, or use Arrow Up and Arrow Down."
        onpointerdown={(e) => down(e, r.id)} onpointermove={move} onpointerup={() => up(true)} onpointercancel={() => up(false)} onlostpointercapture={() => up(false)}
        onkeydown={(e) => gripKey(e, r.id)}
      ><Icon name="grip" size={20} /></button>
    {/if}
    <span class="tm mono">{r.time}</span>
    <div class="n">
      <div class="rt">{r.name}{#if arch}<span class="chip">Archived</span>{/if}</div>
      <div class="fq">{freqLabel(r)}</div>
      <div class="dcs" role="img" aria-label={runDays(r)}>{#each DW as _, d}<span class="dc" class:on={r.days.includes(d)}>{'SMTWTFS'.charAt(d)}</span>{/each}</div>
    </div>
    <div class="ra">
      {#if !arch}<button type="button" class="btn sm" aria-label="Edit routine {r.name}" onclick={() => startEdit(r)}>Edit</button>{/if}
      <button type="button" class="btn sm" aria-label="{arch ? 'Unarchive' : 'Archive'} {r.name}" onclick={() => toggleArchive(r)}>{arch ? 'Unarchive' : 'Archive'}</button>
      <button type="button" class="btn sm danger" aria-label="Delete routine {r.name}" onclick={() => removeRoutine(r)}>Delete</button>
    </div>
  </li>
{/snippet}

<div class="view" id="view-routines" role="tabpanel" aria-labelledby="t-routines">
  <h1 class="vh">Routines</h1>

  <section class="form-sec">
    <div class="list-head"><h2>{editingId ? 'Edit routine' : 'New routine'}</h2>{#if editingId}<span class="chip warn">Editing</span>{/if}</div>
    {#if editingId}<p class="empty note">Editing keeps history: existing completions stay linked to this routine.</p>{/if}
    <div class="fields">
      <label class="lbl">Name
        <input type="text" id="routine-name" bind:this={nameEl} bind:value={name} maxlength="120" placeholder="Routine name" aria-label="Routine name" onkeydown={(e) => { if (e.key === 'Enter') submit(); }} />
      </label>
      <label class="lbl">Time
        <input type="time" bind:this={timeEl} bind:value={time} aria-label="Time" />
      </label>
    </div>
    <div class="days" role="group" aria-label="Days" bind:this={daysEl}>
      {#each DW as dn, i}<button type="button" class="dayb" aria-pressed={days.includes(i)} aria-label={dn} onclick={() => toggleDay(i)}>{'SMTWTFS'.charAt(i)}</button>{/each}
    </div>
    <div class="sws" role="radiogroup" tabindex="-1" aria-label="Accent color" onkeydown={accKey}>
      {#each accents as c}
        <button type="button" role="radio" class="sw {c ? 'a-' + c : ''}" aria-checked={accent === c} tabindex={accent === c ? 0 : -1} aria-label={cap(c)} onclick={() => (accent = c)}>
          {#if c}<i></i>{:else}A{/if}
        </button>
      {/each}
    </div>
    <p class="fmsg" class:err={!!msg && msg !== 'Routine added.'} role="status">{msg}</p>
    <div class="f">
      <button type="button" class="btn pri" onclick={submit}>{editingId ? 'Save changes' : 'Add routine'}</button>
      {#if editingId}<button type="button" class="btn" onclick={() => { reset(); msg = ''; }}>Cancel</button>{/if}
    </div>
  </section>

  <section class="list-sec">
    <div class="list-head"><h2>Routines</h2><span class="chip">{lists.active.length} routine{lists.active.length === 1 ? '' : 's'}{lists.archived.length ? ` · ${lists.archived.length} archived` : ''}</span></div>
    <ul class="rl" bind:this={listEl}>
      {#if !lists.active.length}<li class="empty">No routines yet.</li>{/if}
      {#each lists.active as r (r.id)}{@render routine(r, false)}{/each}
    </ul>
  </section>

  <section class="sec rest" id="rest-card">
    <h2 class="k">Rest period</h2>
    <p class="empty note">For sickness, injury or an emergency. Scheduled routine sessions in the range are excused: they don't count as missed and don't break your streak. Anything already done stays done. Up to {REST_MAX_DAYS} days.</p>
    <div class="f gap">
      <label class="lbl">From<input type="date" bind:value={restFrom} min="1900-01-01" max="2100-12-31" /></label>
      <label class="lbl">To<input type="date" bind:value={restTo} min="1900-01-01" max="2100-12-31" /></label>
      <button type="button" class="btn" onclick={() => excuseRange(restFrom, restTo)}>Excuse these days</button>
    </div>
  </section>

  {#if lists.archived.length}
    <details class="arch" id="archived-card">
      <summary>Archived <span class="mono">{lists.archived.length}</span></summary>
      <ul class="rl">{#each lists.archived as r (r.id)}{@render routine(r, true)}{/each}</ul>
    </details>
  {/if}
</div>

<style>
  .form-sec, .list-sec { border-top: 1px solid var(--line); padding: var(--sp-4) 0; margin-top: var(--sp-4); }
  .list-head { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; margin-bottom: var(--sp-3); }
  .note { margin: var(--sp-2) 0 var(--sp-3); max-width: var(--measure); }
  .fields { display: flex; gap: var(--sp-3); flex-wrap: wrap; }
  .fields .lbl { flex: 1 1 160px; }
  .lbl { display: grid; gap: var(--sp-1); font-size: 13px; color: var(--tx2); }
  .lbl input { min-width: 140px; }
  .days { display: flex; gap: var(--sp-1); margin-top: var(--sp-3); }
  .dayb {
    width: 40px; height: 40px; border-radius: var(--r-pill); border: 1px solid var(--line-ctl);
    background: var(--bg); font: 500 14px var(--font-mono); color: var(--tx2);
    transition: background .12s, color .12s, border-color .12s;
  }
  .dayb:hover { border-color: var(--tx); color: var(--tx); }
  .dayb[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--on-accent); font-weight: 700; }
  .sws { display: flex; gap: var(--sp-1); margin-top: var(--sp-3); flex-wrap: wrap; }
  .sw {
    width: 40px; height: 40px; border-radius: var(--r-pill); border: 1px solid var(--line-ctl);
    background: var(--bg); display: grid; place-items: center; font: 600 12px var(--font-mono); color: var(--tx2);
  }
  .sw i { width: 20px; height: 20px; border-radius: var(--r-pill); background: var(--ac); }
  .sw[aria-checked='true'] { border: 2px solid var(--tx); color: var(--tx); }
  .fmsg { margin: var(--sp-3) 0 0; min-height: 1.2em; font-size: 13px; color: var(--tx2); }
  .fmsg.err { color: var(--danger); }
  .gap { margin-top: var(--sp-3); }
  .rl { list-style: none; margin: 0; padding: 0; display: grid; }
  .ri {
    position: relative; display: grid; grid-template-columns: 44px 64px minmax(0, 1fr) auto;
    grid-template-areas: 'grip time name actions'; align-items: center; gap: var(--sp-2);
    padding: var(--sp-2) 0; border-bottom: 1px solid var(--line);
    transition: background .12s;
  }
  .ri:hover { background: var(--mat-clear); }
  .ri.arch { opacity: .72; border-bottom-style: dashed; }
  .ri.editing { background: var(--mat-clear); }
  .ri.dragging {
    z-index: 3; background: var(--mat-thick); border: var(--glass-edge); border-radius: var(--r-md);
    box-shadow: var(--glass-shadow); padding-inline: var(--sp-2);
  }
  .ri.drop-before::before, .ri.drop-after::after {
    content: ''; position: absolute; left: 0; right: 0; height: 2px; background: var(--accent);
  }
  .ri.drop-before::before { top: -1px; }
  .ri.drop-after::after { bottom: -1px; }
  .grip {
    grid-area: grip; width: 44px; height: 44px; flex: none; border: 0; background: none;
    color: var(--tx2); cursor: grab; touch-action: none; border-radius: var(--r-xs); display: grid; place-items: center;
  }
  .grip:hover { color: var(--tx); background: var(--surface-2); }
  .dragging .grip { cursor: grabbing; }
  .ri .tm { grid-area: time; font: 500 13px var(--font-mono); color: var(--tx2); }
  .n { grid-area: name; min-width: 0; }
  .rt { font-weight: 600; display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; overflow-wrap: anywhere; min-width: 0; }
  .fq { font-size: 12px; color: var(--tx2); margin-top: 2px; }
  .dcs { display: flex; gap: 3px; margin-top: var(--sp-1); }
  .dc {
    width: 16px; height: 20px; display: grid; place-items: center;
    font: 500 11px var(--font-mono); color: var(--tx2);
    border-bottom: 1px solid transparent;
  }
  .dc.on { color: var(--tx); border-bottom: 2px solid var(--ac, var(--accent)); }
  .ra { grid-area: actions; display: flex; gap: var(--sp-2); flex-wrap: wrap; justify-content: flex-end; }

  .rest { margin-top: var(--sp-4); border: 1px dashed var(--line-2); padding: var(--sp-4); }
  .rest .k { margin-bottom: var(--sp-2); }

  .arch { margin-top: var(--sp-4); border-top: 1px solid var(--line); }
  .arch summary {
    min-height: 44px; display: flex; align-items: center; gap: var(--sp-2); cursor: pointer;
    font: 500 var(--fs-label) var(--font-mono); letter-spacing: .1em; text-transform: uppercase; color: var(--tx2);
  }
  .arch summary:hover { color: var(--tx); }

  @media (max-width: 700px) {
    .fields { flex-direction: column; }
    .fields .lbl { flex: none; }
    .days, .sws { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--sp-1); }
    .dayb, .sw { width: 100%; height: 44px; }
    .ri {
      grid-template-columns: 44px minmax(0, 1fr);
      grid-template-areas: 'grip time' 'name name' 'actions actions';
      row-gap: var(--sp-2);
    }
    .ri.arch { grid-template-areas: 'time time' 'name name' 'actions actions'; }
    .ra { justify-content: flex-start; }
  }
</style>
